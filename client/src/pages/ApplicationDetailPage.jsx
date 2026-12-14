import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Edit2, ExternalLink, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { InterviewSection } from '../components/InterviewSection.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { api } from '../services/api.js';
import {
  APPLICATION_STATUSES,
  formatDate,
  formatDateTime,
  formatSalary,
  isFollowUpOverdue,
} from '../utils/constants.js';

export function ApplicationDetailPage({
  onEditRequest,
  onDataChanged,
  onNotify,
  refreshVersion,
}) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getApplication(id);
      setApplication(res.data);
    } catch (err) {
      setError(err.message || 'Unable to load application');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail, refreshVersion]);

  const handleStageChange = async (nextStatus) => {
    if (!application || application.status === nextStatus) return;
    setBusy(true);
    try {
      const res = await api.updateApplication(id, { status: nextStatus });
      setApplication(res.data);
      onDataChanged();
      onNotify(`Moved to ${nextStatus}`);
    } catch (err) {
      onNotify(err.message || 'Failed to update stage', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await api.deleteApplication(id);
      onDataChanged();
      onNotify('Application deleted');
      navigate('/');
    } catch (err) {
      onNotify(err.message || 'Failed to delete application', 'error');
      setBusy(false);
    }
  };

  const handleAddInterview = async (payload) => {
    setBusy(true);
    try {
      const res = await api.addInterview(id, payload);
      setApplication(res.data);
      onDataChanged();
      onNotify('Interview round added');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateInterview = async (interviewId, payload) => {
    setBusy(true);
    try {
      const res = await api.updateInterview(id, interviewId, payload);
      setApplication(res.data);
      onDataChanged();
      onNotify('Interview updated');
    } catch (err) {
      onNotify(err.message || 'Failed to update interview', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteInterview = async (interviewId) => {
    setBusy(true);
    try {
      const res = await api.deleteInterview(id, interviewId);
      setApplication(res.data);
      onDataChanged();
      onNotify('Interview round removed');
    } catch (err) {
      onNotify(err.message || 'Failed to delete interview', 'error');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <div className="empty-state">Loading application details...</div>;
  }

  if (error || !application) {
    return (
      <div className="empty-state">
        <p style={{ color: 'var(--danger)' }}>{error || 'Application not found'}</p>
        <Link to="/" className="btn btn-secondary">
          <ArrowLeft size={16} />
          Back to Pipeline
        </Link>
      </div>
    );
  }

  const overdue = isFollowUpOverdue(application.followUpDate, application.status);

  return (
    <>
      <div style={{ marginBottom: 14 }}>
        <Link to="/" className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} />
          Back to Pipeline
        </Link>
      </div>

      <div className="detail-header">
        <div>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#64748b' }}>
            {application.company}
          </div>
          <h1 style={{ margin: '4px 0 8px', fontSize: '1.65rem' }}>
            {application.role}
          </h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <StatusBadge type="status" value={application.status} />
            <StatusBadge type="priority" value={application.priority} />
            {overdue && (
              <span className="followup-pill overdue">
                Follow-up overdue ({formatDate(application.followUpDate)})
              </span>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {application.jobUrl && (
            <a
              href={application.jobUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary"
            >
              <ExternalLink size={15} />
              Job Posting
            </a>
          )}
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onEditRequest(application)}
          >
            <Edit2 size={15} />
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 size={15} />
            Delete
          </button>
        </div>
      </div>

      <div className="stage-stepper" role="group" aria-label="Move application stage">
        {APPLICATION_STATUSES.map((stage) => (
          <button
            key={stage.value}
            type="button"
            disabled={busy}
            className={`stage-step-btn ${application.status === stage.value ? 'active' : ''}`}
            onClick={() => handleStageChange(stage.value)}
          >
            {stage.label}
          </button>
        ))}
      </div>

      <div className="detail-grid">
        <div>
          <section className="panel">
            <h2 className="panel-title">Role Overview</h2>
            <div className="info-grid">
              <div>
                <div className="info-item-label">Location & Mode</div>
                <div className="info-item-value">
                  {application.location || 'Unspecified'} ({application.workMode})
                </div>
              </div>
              <div>
                <div className="info-item-label">Employment Type</div>
                <div className="info-item-value" style={{ textTransform: 'capitalize' }}>
                  {application.employmentType}
                </div>
              </div>
              <div>
                <div className="info-item-label">Compensation Range</div>
                <div className="info-item-value">
                  {formatSalary(application.salaryRange)}
                </div>
              </div>
              <div>
                <div className="info-item-label">Source</div>
                <div className="info-item-value">{application.source || '—'}</div>
              </div>
              <div>
                <div className="info-item-label">Applied Date</div>
                <div className="info-item-value">{formatDate(application.appliedDate)}</div>
              </div>
              <div>
                <div className="info-item-label">Follow-up Date</div>
                <div className="info-item-value">{formatDate(application.followUpDate)}</div>
              </div>
            </div>

            {application.notes && (
              <div style={{ marginTop: 18 }}>
                <div className="info-item-label">Notes</div>
                <p style={{ margin: '6px 0 0', whiteSpace: 'pre-wrap', color: '#334155' }}>
                  {application.notes}
                </p>
              </div>
            )}
          </section>

          <InterviewSection
            interviews={application.interviews}
            busy={busy}
            onAddInterview={handleAddInterview}
            onUpdateInterview={handleUpdateInterview}
            onDeleteInterview={handleDeleteInterview}
          />
        </div>

        <aside>
          <section className="panel">
            <h2 className="panel-title">Recruiter / Contact</h2>
            {application.contact?.name || application.contact?.email ? (
              <div style={{ display: 'grid', gap: 10 }}>
                <div>
                  <div className="info-item-label">Name</div>
                  <div className="info-item-value">
                    {application.contact.name || '—'}
                  </div>
                </div>
                <div>
                  <div className="info-item-label">Email</div>
                  <div className="info-item-value">
                    {application.contact.email || '—'}
                  </div>
                </div>
                {application.contact.role && (
                  <div>
                    <div className="info-item-label">Title</div>
                    <div className="info-item-value">{application.contact.role}</div>
                  </div>
                )}
              </div>
            ) : (
              <p style={{ margin: 0, color: '#64748b', fontSize: '0.88rem' }}>
                No recruiter contact saved yet.
              </p>
            )}
          </section>

          <section className="panel">
            <h2 className="panel-title">Stage History</h2>
            {(application.statusHistory || []).length === 0 ? (
              <p style={{ margin: 0, color: '#64748b', fontSize: '0.88rem' }}>
                No stage changes recorded.
              </p>
            ) : (
              [...application.statusHistory].reverse().map((entry, idx) => (
                <div key={`${entry.to}-${idx}`} className="timeline-item">
                  <span>
                    {entry.from ? `${entry.from} → ` : 'Created as '}
                    <strong style={{ textTransform: 'capitalize' }}>{entry.to}</strong>
                  </span>
                  <span style={{ color: '#64748b', fontSize: '0.78rem' }}>
                    {formatDateTime(entry.changedAt)}
                  </span>
                </div>
              ))
            )}
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete Application"
        message={`Are you sure you want to delete "${application.role}" at ${application.company}?`}
        busy={busy}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
