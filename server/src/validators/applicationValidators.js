import { z } from 'zod';
import {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
  INTERVIEW_FORMATS,
  INTERVIEW_OUTCOMES,
  PRIORITIES,
  WORK_MODES,
} from '../models/Application.js';

const optionalTrimmedString = (max) =>
  z.preprocess(
    (val) => (typeof val === 'string' ? val.trim() : val),
    z.string().max(max).optional()
  );

const optionalUrl = z.preprocess(
  (val) => (typeof val === 'string' ? val.trim() : val),
  z
    .union([
      z.literal(''),
      z
        .string()
        .max(500)
        .refine(
          (val) => {
            try {
              const parsed = new URL(val);
              return parsed.protocol === 'http:' || parsed.protocol === 'https:';
            } catch {
              return false;
            }
          },
          { message: 'Job URL must start with http:// or https://' }
        ),
    ])
    .optional()
);

const optionalEmail = z.preprocess(
  (val) => (typeof val === 'string' ? val.trim() : val),
  z.union([z.literal(''), z.string().email('Invalid contact email').max(150)]).optional()
);

const optionalDate = z.preprocess((val) => {
  if (val === '' || val === undefined) return undefined;
  if (val === null) return null;
  return val;
}, z.union([z.coerce.date(), z.null()]).optional());

const optionalSalaryNumber = z.preprocess((val) => {
  if (val === '' || val === null || val === undefined) return undefined;
  const num = Number(val);
  return Number.isNaN(num) ? val : num;
}, z.number().min(0, 'Salary must be 0 or greater').optional());

const salaryRangeSchema = z
  .object({
    min: optionalSalaryNumber,
    max: optionalSalaryNumber,
    currency: optionalTrimmedString(10),
  })
  .refine(
    (data) =>
      data.min === undefined || data.max === undefined || data.max >= data.min,
    {
      message: 'Maximum salary must be greater than or equal to minimum salary',
      path: ['max'],
    }
  )
  .optional();

const contactSchema = z
  .object({
    name: optionalTrimmedString(100),
    email: optionalEmail,
    role: optionalTrimmedString(100),
  })
  .optional();

export const createApplicationSchema = z.object({
  company: z.string().trim().min(1, 'Company name is required').max(100),
  role: z.string().trim().min(1, 'Role title is required').max(120),
  location: optionalTrimmedString(100),
  workMode: z.enum(WORK_MODES).optional(),
  employmentType: z.enum(EMPLOYMENT_TYPES).optional(),
  status: z.enum(APPLICATION_STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  salaryRange: salaryRangeSchema,
  jobUrl: optionalUrl,
  source: optionalTrimmedString(80),
  appliedDate: optionalDate,
  followUpDate: optionalDate,
  contact: contactSchema,
  notes: optionalTrimmedString(2000),
});

export const updateApplicationSchema = createApplicationSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update',
  });

export const listApplicationsQuerySchema = z.object({
  q: optionalTrimmedString(100),
  status: z.enum(APPLICATION_STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  workMode: z.enum(WORK_MODES).optional(),
  followUpDue: z
    .enum(['true', 'false'])
    .transform((val) => val === 'true')
    .optional(),
  sort: z.enum(['newest', 'oldest', 'followUp', 'company']).optional().default('newest'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(50),
});

export const createInterviewSchema = z.object({
  round: z.string().trim().min(1, 'Interview round name is required').max(100),
  scheduledAt: z.coerce.date({
    required_error: 'Interview date and time are required',
    invalid_type_error: 'Invalid interview date',
  }),
  interviewer: optionalTrimmedString(100),
  format: z.enum(INTERVIEW_FORMATS).optional(),
  outcome: z.enum(INTERVIEW_OUTCOMES).optional(),
  feedback: optionalTrimmedString(1000),
});

export const updateInterviewSchema = createInterviewSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one interview field must be provided to update',
  });
