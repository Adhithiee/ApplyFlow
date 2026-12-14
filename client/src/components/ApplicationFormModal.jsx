import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
  PRIORITIES,
  WORK_MODES,
  toDateInputValue,
} from '../utils/constants.js';

const EMPTY_FORM = {
  company: '',
  role: '',
  location: '',
  workMode: 'remote',
  employmentType: 'full-time',
  status: 'wishlist',
  priority: 'medium',
  salaryMin: '',
  salaryMax: '',
  salaryCurrency: 'USD',
  jobUrl: '',
  source: '',
  appliedDate: '',
  followUpDate: '',
  contactName: '',
  contactEmail: '',
  contactRole: '',
  notes: '',
};

function mapAppToForm(app) {
  if (!app) return EMPTY_FORM;
  return {
    company: app.company || '',
    role: app.role || '',
    location: app.location || '',
    workMode: app.workMode || 'remote',
    employmentType: app.employmentType || 'full-time',
    status: app.status || 'wishlist',
    priority: app.priority || 'medium',
    salaryMin: app.salaryRange?.min ?? '',
    salaryMax: app.salaryRange?.max ?? '',
    salaryCurrency: app.salaryRange?.currency || 'USD',
    jobUrl: app.jobUrl || '',
    source: app.source || '',
    appliedDate: toDateInputValue(app.appliedDate),
    followUpDate: toDateInputValue(app.followUpDate),
    contactName: app.contact?.name || '',
    contactEmail: app.contact?.email || '',
    contactRole: app.contact?.role || '',
    notes: app.notes || '',
  };
}

function validateForm(form) {
  const errors = {};
  if (!form.company.trim()) errors.company = 'Company name is required';
  if (!form.role.trim()) errors.role = 'Role title is required';

  if (form.jobUrl.trim()) {
    try {
      const parsed = new URL(form.jobUrl.trim());
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.jobUrl = 'URL must start with http:// or https://';
      }
    } catch {
      errors.jobUrl = 'Please enter a valid URL';
    }
  }

  if (form.contactEmail.trim() && !/^\S+@\S+\.\S+$/.test(form.contactEmail.trim())) {
    errors.contactEmail = 'Please enter a valid email address';
  }

  const minVal = form.salaryMin !== '' ? Number(form.salaryMin) : null;
  const maxVal = form.salaryMax !== '' ? Number(form.salaryMax) : null;

  if (minVal !== null && (Number.isNaN(minVal) || minVal < 0)) {
    errors.salaryMin = 'Minimum salary must be 0 or greater';
  }
  if (maxVal !== null && (Number.isNaN(maxVal) || maxVal < 0)) {
    errors.salaryMax = 'Maximum salary must be 0 or greater';
  }
  if (minVal !== null && maxVal !== null && maxVal < minVal) {
    errors.salaryMax = 'Maximum salary must be >= minimum salary';
  }

  return errors;
}

export function ApplicationFormModal({
  open,
  initialData,
  busy = false,
  onSubmit,
  onClose,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (open) {
      setForm(mapAppToForm(initialData));
      setErrors({});
      setSubmitError('');
    }
  }, [open, initialData]);

  if (!open) return null;

  const isEditing = Boolean(initialData?._id);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      company: form.company.trim(),
      role: form.role.trim(),
      location: form.location.trim(),
      workMode: form.workMode,
      employmentType: form.employmentType,
      status: form.status,
      priority: form.priority,
      salaryRange: {
        min: form.salaryMin === '' ? undefined : Number(form.salaryMin),
        max: form.salaryMax === '' ? undefined : Number(form.salaryMax),
        currency: form.salaryCurrency.trim() || 'USD',
      },
      jobUrl: form.jobUrl.trim(),
      source: form.source.trim(),
      appliedDate: form.appliedDate ? form.appliedDate : null,
      followUpDate: form.followUpDate ? form.followUpDate : null,
      contact: {
        name: form.contactName.trim(),
        email: form.contactEmail.trim(),
        role: form.contactRole.trim(),
      },
      notes: form.notes.trim(),
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      setSubmitError(err.message || 'Failed to save application');
      if (Array.isArray(err.errors)) {
        const mapped = {};
        err.errors.forEach((item) => {
          const key =
            item.field === 'salaryRange.max'
              ? 'salaryMax'
              : item.field === 'contact.email'
                ? 'contactEmail'
                : item.field;
          mapped[key] = item.message;
        });
        setErrors((prev) => ({ ...prev, ...mapped }));
      }
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <h2>{isEditing ? 'Edit Application' : 'Add Job Application'}</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {submitError && (
              <div className="alert-error" role="alert">
                <span>{submitError}</span>
              </div>
            )}

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="company">
                  Company *
                </label>
                <input
                  id="company"
                  className="input"
                  value={form.company}
                  onChange={(e) => handleChange('company', e.target.value)}
                  placeholder="e.g. Stripe"
                />
                {errors.company && <span className="field-error">{errors.company}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="role">
                  Role Title *
                </label>
                <input
                  id="role"
                  className="input"
                  value={form.role}
                  onChange={(e) => handleChange('role', e.target.value)}
                  placeholder="e.g. Full-Stack Engineer"
                />
                {errors.role && <span className="field-error">{errors.role}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="status">
                  Stage
                </label>
                <select
                  id="status"
                  className="select"
                  value={form.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                >
                  {APPLICATION_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="priority">
                  Priority
                </label>
                <select
                  id="priority"
                  className="select"
                  value={form.priority}
                  onChange={(e) => handleChange('priority', e.target.value)}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="workMode">
                  Work Mode
                </label>
                <select
                  id="workMode"
                  className="select"
                  value={form.workMode}
                  onChange={(e) => handleChange('workMode', e.target.value)}
                >
                  {WORK_MODES.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="employmentType">
                  Employment Type
                </label>
                <select
                  id="employmentType"
                  className="select"
                  value={form.employmentType}
                  onChange={(e) => handleChange('employmentType', e.target.value)}
                >
                  {EMPLOYMENT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="location">
                  Location
                </label>
                <input
                  id="location"
                  className="input"
                  value={form.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder="e.g. Bengaluru / Remote"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="source">
                  Source
                </label>
                <input
                  id="source"
                  className="input"
                  value={form.source}
                  onChange={(e) => handleChange('source', e.target.value)}
                  placeholder="e.g. LinkedIn, Referral"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="appliedDate">
                  Applied Date
                </label>
                <input
                  id="appliedDate"
                  type="date"
                  className="input"
                  value={form.appliedDate}
                  onChange={(e) => handleChange('appliedDate', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="followUpDate">
                  Follow-up Date
                </label>
                <input
                  id="followUpDate"
                  type="date"
                  className="input"
                  value={form.followUpDate}
                  onChange={(e) => handleChange('followUpDate', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="salaryMin">
                  Salary Min ({form.salaryCurrency})
                </label>
                <input
                  id="salaryMin"
                  type="number"
                  min="0"
                  className="input"
                  value={form.salaryMin}
                  onChange={(e) => handleChange('salaryMin', e.target.value)}
                  placeholder="e.g. 120000"
                />
                {errors.salaryMin && <span className="field-error">{errors.salaryMin}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="salaryMax">
                  Salary Max ({form.salaryCurrency})
                </label>
                <input
                  id="salaryMax"
                  type="number"
                  min="0"
                  className="input"
                  value={form.salaryMax}
                  onChange={(e) => handleChange('salaryMax', e.target.value)}
                  placeholder="e.g. 155000"
                />
                {errors.salaryMax && <span className="field-error">{errors.salaryMax}</span>}
              </div>

              <div className="form-group full">
                <label className="form-label" htmlFor="jobUrl">
                  Job Posting URL
                </label>
                <input
                  id="jobUrl"
                  type="url"
                  className="input"
                  value={form.jobUrl}
                  onChange={(e) => handleChange('jobUrl', e.target.value)}
                  placeholder="https://company.com/careers/role"
                />
                {errors.jobUrl && <span className="field-error">{errors.jobUrl}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contactName">
                  Recruiter / Contact Name
                </label>
                <input
                  id="contactName"
                  className="input"
                  value={form.contactName}
                  onChange={(e) => handleChange('contactName', e.target.value)}
                  placeholder="e.g. Maya Lin"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contactEmail">
                  Contact Email
                </label>
                <input
                  id="contactEmail"
                  type="email"
                  className="input"
                  value={form.contactEmail}
                  onChange={(e) => handleChange('contactEmail', e.target.value)}
                  placeholder="maya@company.com"
                />
                {errors.contactEmail && (
                  <span className="field-error">{errors.contactEmail}</span>
                )}
              </div>

              <div className="form-group full">
                <label className="form-label" htmlFor="notes">
                  Notes
                </label>
                <textarea
                  id="notes"
                  rows={3}
                  className="textarea"
                  value={form.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  placeholder="Key requirements, referral context, prep topics..."
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={busy}>
              {busy ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
