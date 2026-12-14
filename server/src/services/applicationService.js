import {
  ACTIVE_STATUSES,
  APPLICATION_STATUSES,
  Application,
  TERMINAL_STATUSES,
} from '../models/Application.js';
import { AppError } from '../utils/AppError.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function getEndOfToday() {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return end;
}

const SORT_MAP = {
  newest: { updatedAt: -1, createdAt: -1 },
  oldest: { createdAt: 1 },
  followUp: { followUpDate: 1, updatedAt: -1 },
  company: { company: 1, role: 1 },
};

export async function getApplicationStats() {
  const now = new Date();
  const endOfToday = getEndOfToday();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [facetResult] = await Application.aggregate([
    {
      $facet: {
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        followUpsDue: [
          {
            $match: {
              followUpDate: { $lte: endOfToday },
              status: { $nin: TERMINAL_STATUSES },
            },
          },
          { $count: 'count' },
        ],
        upcomingInterviews: [
          { $unwind: '$interviews' },
          {
            $match: {
              'interviews.outcome': 'pending',
              'interviews.scheduledAt': { $gte: now, $lte: nextWeek },
            },
          },
          { $count: 'count' },
        ],
        submittedAndConverted: [
          { $match: { status: { $ne: 'wishlist' } } },
          {
            $group: {
              _id: null,
              submitted: { $sum: 1 },
              progressed: {
                $sum: {
                  $cond: [
                    {
                      $or: [
                        { $in: ['$status', ['interview', 'offer']] },
                        { $gt: [{ $size: '$interviews' }, 0] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },
            },
          },
        ],
      },
    },
  ]);

  const statusCounts = Object.fromEntries(
    APPLICATION_STATUSES.map((status) => [status, 0])
  );

  for (const row of facetResult?.byStatus || []) {
    if (row._id in statusCounts) {
      statusCounts[row._id] = row.count;
    }
  }

  const total = Object.values(statusCounts).reduce((sum, count) => sum + count, 0);
  const active = ACTIVE_STATUSES.reduce(
    (sum, status) => sum + statusCounts[status],
    0
  );
  const followUpsDue = facetResult?.followUpsDue?.[0]?.count || 0;
  const upcomingInterviews = facetResult?.upcomingInterviews?.[0]?.count || 0;

  const submittedInfo = facetResult?.submittedAndConverted?.[0];
  const conversionRate =
    submittedInfo && submittedInfo.submitted > 0
      ? Math.round((submittedInfo.progressed / submittedInfo.submitted) * 100)
      : 0;

  return {
    total,
    active,
    followUpsDue,
    upcomingInterviews,
    conversionRate,
    byStatus: statusCounts,
  };
}

export async function listApplications(query) {
  const { q, status, priority, workMode, followUpDue, sort, page, limit } = query;

  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (workMode) filter.workMode = workMode;

  if (followUpDue) {
    filter.followUpDate = { $lte: getEndOfToday() };
    if (!status) {
      filter.status = { $nin: TERMINAL_STATUSES };
    }
  }

  if (q) {
    const regex = new RegExp(escapeRegex(q), 'i');
    filter.$or = [
      { company: regex },
      { role: regex },
      { location: regex },
      { notes: regex },
    ];
  }

  const sortOrder = SORT_MAP[sort] || SORT_MAP.newest;
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Application.find(filter).sort(sortOrder).skip(skip).limit(limit),
    Application.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function createApplication(payload) {
  const status = payload.status || 'wishlist';
  const docData = {
    ...payload,
    status,
    statusHistory: [{ from: null, to: status, changedAt: new Date() }],
  };

  if (docData.appliedDate === null) {
    delete docData.appliedDate;
  }
  if (docData.followUpDate === null) {
    delete docData.followUpDate;
  }

  if (status === 'applied' && !docData.appliedDate) {
    docData.appliedDate = new Date();
  }

  const application = await Application.create(docData);
  return application;
}

export async function getApplicationById(id) {
  const application = await Application.findById(id);
  if (!application) {
    throw new AppError('Application not found', 404);
  }
  return application;
}

export async function updateApplication(id, updates) {
  const application = await getApplicationById(id);
  const previousStatus = application.status;

  if (updates.salaryRange) {
    const mergedSalary = {
      min:
        updates.salaryRange.min !== undefined
          ? updates.salaryRange.min
          : application.salaryRange?.min,
      max:
        updates.salaryRange.max !== undefined
          ? updates.salaryRange.max
          : application.salaryRange?.max,
      currency:
        updates.salaryRange.currency !== undefined
          ? updates.salaryRange.currency
          : application.salaryRange?.currency || 'USD',
    };

    if (
      mergedSalary.min !== undefined &&
      mergedSalary.max !== undefined &&
      mergedSalary.max < mergedSalary.min
    ) {
      throw new AppError(
        'Maximum salary must be greater than or equal to minimum salary',
        400,
        [
          {
            field: 'salaryRange.max',
            message: 'Maximum salary must be greater than or equal to minimum salary',
          },
        ]
      );
    }
    application.salaryRange = mergedSalary;
  }

  if (updates.contact) {
    application.contact = {
      name: updates.contact.name ?? application.contact?.name ?? '',
      email: updates.contact.email ?? application.contact?.email ?? '',
      role: updates.contact.role ?? application.contact?.role ?? '',
    };
  }

  const simpleFields = [
    'company',
    'role',
    'location',
    'workMode',
    'employmentType',
    'status',
    'priority',
    'jobUrl',
    'source',
    'notes',
  ];

  for (const field of simpleFields) {
    if (updates[field] !== undefined) {
      application[field] = updates[field];
    }
  }

  if (updates.appliedDate === null) {
    application.appliedDate = undefined;
  } else if (updates.appliedDate !== undefined) {
    application.appliedDate = updates.appliedDate;
  }

  if (updates.followUpDate === null) {
    application.followUpDate = undefined;
  } else if (updates.followUpDate !== undefined) {
    application.followUpDate = updates.followUpDate;
  }

  if (updates.status && updates.status !== previousStatus) {
    application.statusHistory.push({
      from: previousStatus,
      to: updates.status,
      changedAt: new Date(),
    });

    if (updates.status === 'applied' && !application.appliedDate) {
      application.appliedDate = new Date();
    }
  }

  await application.save();
  return application;
}

export async function deleteApplication(id) {
  const deleted = await Application.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError('Application not found', 404);
  }
  return deleted;
}

export async function addInterview(applicationId, interviewData) {
  const application = await getApplicationById(applicationId);

  application.interviews.push(interviewData);

  if (application.status === 'wishlist' || application.status === 'applied') {
    const previousStatus = application.status;
    application.status = 'interview';
    application.statusHistory.push({
      from: previousStatus,
      to: 'interview',
      changedAt: new Date(),
    });
  }

  await application.save();
  return application;
}

export async function updateInterview(applicationId, interviewId, updates) {
  const application = await getApplicationById(applicationId);
  const interview = application.interviews.id(interviewId);

  if (!interview) {
    throw new AppError('Interview round not found', 404);
  }

  const fields = ['round', 'scheduledAt', 'interviewer', 'format', 'outcome', 'feedback'];
  for (const field of fields) {
    if (updates[field] !== undefined) {
      interview[field] = updates[field];
    }
  }

  await application.save();
  return application;
}

export async function deleteInterview(applicationId, interviewId) {
  const application = await getApplicationById(applicationId);
  const interview = application.interviews.id(interviewId);

  if (!interview) {
    throw new AppError('Interview round not found', 404);
  }

  interview.deleteOne();
  await application.save();
  return application;
}
