import { useState } from 'react';
import { CalendarPlus, Trash2 } from 'lucide-react';
import {
  INTERVIEW_FORMATS,
  INTERVIEW_OUTCOMES,
  formatDateTime,
} from '../utils/constants.js';
import { StatusBadge } from './StatusBadge.jsx';

const INITIAL_INTERVIEW = {
  round: '',
  scheduledAt: '',
  interviewer: '',
  format: 'video',
  feedback: '',
};

export function InterviewSection({
  interviews = [],
  busy = false,
  onAddInterview,
  onUpdateInterview,
  onDeleteInterview,
}) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(INITIAL_INTERVIEW);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.round.trim()) {
      setError('Interview round name is required');
      return;
    }
    if (!form.scheduledAt) {
      setError('Date and time are required');
      return;
    }

    try {
      await onAddInterview({
        round: form.round.trim(),
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        interviewer: form.interviewer.trim(),
        format: form.format,
        feedback: form.feedback.trim(),
      });
      setForm(INITIAL_INTERVIEW);
      setShowForm(false);
    } catch (err) {
      setError(err.message || 'Failed to add interview');
    }
  };

  return (
    <section className="panel">
      <div className="panel-title">
        <span>Interview Rounds ({interviews.length})</span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => setShowForm((v) => !v)}
        >
          <CalendarPlus size={14} />
          {showForm ? 'Cancel' : 'Add Round'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          style={{
            border: '1px solid var(--border)',
            borderRadius: 8,
            padding: 14,
            marginBottom: 16,
            background: '#f8fafc',
          }}
        >
          {error && (
            <div className="alert-error" role="alert">
              <span>{error}</span>
            </div>
          )}
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="round">
                Round Name *
              </label>
              <input
                id="round"
                className="input"
                value={form.round}
                onChange={(e) => setForm({ ...form, round: e.target.value })}
                placeholder="e.g. Technical Coding Round"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="scheduledAt">
                Date & Time *
              </label>
              <input
                id="scheduledAt"
                type="datetime-local"
                className="input"
                value={form.scheduledAt}
                onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="format">
                Format
              </label>
              <select
                id="format"
                className="select"
                value={form.format}
                onChange={(e) => setForm({ ...form, format: e.target.value })}
              >
                {INTERVIEW_FORMATS.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="interviewer">
                Interviewer
              </label>
              <input
                id="interviewer"
                className="input"
                value={form.interviewer}
                onChange={(e) => setForm({ ...form, interviewer: e.target.value })}
                placeholder="e.g. Alex Rivera"
              />
            </div>

            <div className="form-group full">
              <label className="form-label" htmlFor="feedback">
                Prep Notes / Feedback
              </label>
              <textarea
                id="feedback"
                rows={2}
                className="textarea"
                value={form.feedback}
                onChange={(e) => setForm({ ...form, feedback: e.target.value })}
                placeholder="Topics to cover or post-interview notes..."
              />
            </div>
          </div>

          <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
              {busy ? 'Saving...' : 'Save Interview'}
            </button>
          </div>
        </form>
      )}

      {interviews.length === 0 ? (
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
          No interview rounds logged yet. Adding a round automatically moves Wishlist or
          Applied roles to the Interview stage.
        </p>
      ) : (
        interviews.map((item) => (
          <div key={item._id} className="interview-card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 10,
              }}
            >
              <div>
                <div style={{ fontWeight: 700 }}>{item.round}</div>
                <div style={{ fontSize: '0.82rem', color: '#64748b' }}>
                  {formatDateTime(item.scheduledAt)} · {item.format}
                  {item.interviewer ? ` · with ${item.interviewer}` : ''}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <StatusBadge type="outcome" value={item.outcome} />
                <select
                  className="stage-select-mini"
                  aria-label={`Outcome for ${item.round}`}
                  value={item.outcome}
                  onChange={(e) =>
                    onUpdateInterview(item._id, { outcome: e.target.value })
                  }
                >
                  {INTERVIEW_OUTCOMES.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  title="Remove interview round"
                  onClick={() => onDeleteInterview(item._id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {item.feedback && (
              <p style={{ margin: '8px 0 0', fontSize: '0.86rem', color: '#334155' }}>
                {item.feedback}
              </p>
            )}
          </div>
        ))
      )}
    </section>
  );
}
