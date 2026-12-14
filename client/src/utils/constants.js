export const APPLICATION_STATUSES = [
  { value: 'wishlist', label: 'Wishlist' },
  { value: 'applied', label: 'Applied' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
];

export const WORK_MODES = [
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'onsite', label: 'Onsite' },
];

export const EMPLOYMENT_TYPES = [
  { value: 'full-time', label: 'Full-Time' },
  { value: 'part-time', label: 'Part-Time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
];

export const PRIORITIES = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

export const INTERVIEW_FORMATS = [
  { value: 'video', label: 'Video Call' },
  { value: 'phone', label: 'Phone Screen' },
  { value: 'onsite', label: 'Onsite' },
  { value: 'take-home', label: 'Take-Home' },
];

export const INTERVIEW_OUTCOMES = [
  { value: 'pending', label: 'Pending' },
  { value: 'passed', label: 'Passed' },
  { value: 'failed', label: 'Failed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Recently Updated' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'followUp', label: 'Follow-up Date' },
  { value: 'company', label: 'Company (A–Z)' },
];

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function toDateInputValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export function formatSalary(salaryRange) {
  if (!salaryRange || (salaryRange.min == null && salaryRange.max == null)) {
    return 'Not specified';
  }
  const currency = salaryRange.currency || 'USD';
  const fmt = (n) =>
    new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(n);

  try {
    if (salaryRange.min != null && salaryRange.max != null) {
      return `${fmt(salaryRange.min)} – ${fmt(salaryRange.max)}`;
    }
    if (salaryRange.min != null) return `From ${fmt(salaryRange.min)}`;
    return `Up to ${fmt(salaryRange.max)}`;
  } catch {
    const min = salaryRange.min ?? '';
    const max = salaryRange.max ?? '';
    return `${currency} ${min}${min && max ? ' - ' : ''}${max}`;
  }
}

export function isFollowUpOverdue(followUpDate, status) {
  if (!followUpDate) return false;
  if (['offer', 'rejected', 'withdrawn'].includes(status)) return false;
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);
  return new Date(followUpDate) <= endOfToday;
}
