import mongoose from 'mongoose';

export const APPLICATION_STATUSES = [
  'wishlist',
  'applied',
  'interview',
  'offer',
  'rejected',
  'withdrawn',
];

export const ACTIVE_STATUSES = ['wishlist', 'applied', 'interview', 'offer'];
export const TERMINAL_STATUSES = ['offer', 'rejected', 'withdrawn'];
export const WORK_MODES = ['remote', 'hybrid', 'onsite'];
export const EMPLOYMENT_TYPES = ['full-time', 'part-time', 'contract', 'internship'];
export const PRIORITIES = ['low', 'medium', 'high'];
export const INTERVIEW_FORMATS = ['phone', 'video', 'onsite', 'take-home'];
export const INTERVIEW_OUTCOMES = ['pending', 'passed', 'failed', 'cancelled'];

const interviewSchema = new mongoose.Schema(
  {
    round: {
      type: String,
      required: [true, 'Interview round name is required'],
      trim: true,
      maxlength: [100, 'Interview round name cannot exceed 100 characters'],
    },
    scheduledAt: {
      type: Date,
      required: [true, 'Interview date and time are required'],
    },
    interviewer: {
      type: String,
      trim: true,
      maxlength: [100, 'Interviewer name cannot exceed 100 characters'],
      default: '',
    },
    format: {
      type: String,
      enum: {
        values: INTERVIEW_FORMATS,
        message: 'Invalid interview format',
      },
      default: 'video',
    },
    outcome: {
      type: String,
      enum: {
        values: INTERVIEW_OUTCOMES,
        message: 'Invalid interview outcome',
      },
      default: 'pending',
    },
    feedback: {
      type: String,
      trim: true,
      maxlength: [1000, 'Interview feedback cannot exceed 1000 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

const statusHistorySchema = new mongoose.Schema(
  {
    from: {
      type: String,
      enum: [...APPLICATION_STATUSES, null],
      default: null,
    },
    to: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role title is required'],
      trim: true,
      maxlength: [120, 'Role title cannot exceed 120 characters'],
    },
    location: {
      type: String,
      trim: true,
      maxlength: [100, 'Location cannot exceed 100 characters'],
      default: '',
    },
    workMode: {
      type: String,
      enum: {
        values: WORK_MODES,
        message: 'Invalid work mode',
      },
      default: 'remote',
    },
    employmentType: {
      type: String,
      enum: {
        values: EMPLOYMENT_TYPES,
        message: 'Invalid employment type',
      },
      default: 'full-time',
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Invalid application status',
      },
      default: 'wishlist',
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITIES,
        message: 'Invalid priority',
      },
      default: 'medium',
    },
    salaryRange: {
      min: {
        type: Number,
        min: [0, 'Minimum salary cannot be negative'],
      },
      max: {
        type: Number,
        min: [0, 'Maximum salary cannot be negative'],
      },
      currency: {
        type: String,
        trim: true,
        uppercase: true,
        maxlength: 10,
        default: 'USD',
      },
    },
    jobUrl: {
      type: String,
      trim: true,
      maxlength: [500, 'Job URL cannot exceed 500 characters'],
      default: '',
    },
    source: {
      type: String,
      trim: true,
      maxlength: [80, 'Source cannot exceed 80 characters'],
      default: '',
    },
    appliedDate: {
      type: Date,
    },
    followUpDate: {
      type: Date,
    },
    contact: {
      name: {
        type: String,
        trim: true,
        maxlength: [100, 'Contact name cannot exceed 100 characters'],
        default: '',
      },
      email: {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: [150, 'Contact email cannot exceed 150 characters'],
        default: '',
      },
      role: {
        type: String,
        trim: true,
        maxlength: [100, 'Contact role cannot exceed 100 characters'],
        default: '',
      },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
      default: '',
    },
    interviews: {
      type: [interviewSchema],
      default: [],
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

applicationSchema.index({ status: 1, updatedAt: -1 });
applicationSchema.index({ followUpDate: 1 });
applicationSchema.index({
  company: 'text',
  role: 'text',
  location: 'text',
  notes: 'text',
});

export const Application = mongoose.model('Application', applicationSchema);
