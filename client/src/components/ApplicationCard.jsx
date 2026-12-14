import { Calendar, Edit2, ExternalLink, MapPin, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  APPLICATION_STATUSES,
  formatDate,
  isFollowUpOverdue,
} from '../utils/constants.js';
import { StatusBadge } from './StatusBadge.jsx';

export function ApplicationCard({ application, onStageChange, onEdit, onDelete }) {
  const overdue = isFollowUpOverdue(application.followUpDate, application.status);
  const interviewCount = application.interviews?.length || 0;

  return (
    <article className="app-card">
      <div className="app-card-top">
        <div>
          <div className="app-card-company">{application.company}</div>
          <Link to={`/applications/${application._id}`} className="app-card-role">
            {application.role}
          </Link>
        </div>
        <StatusBadge type="priority" value={application.priority} />
      </div>

      <div className="app-card-meta">
        <span>
          <MapPin size={12} />
          {application.location || application.workMode}
        </span>
        {interviewCount > 0 && (
          <span>
            <Calendar size={12} />
            {interviewCount} round{interviewCount > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {application.followUpDate && (
        <div>
          <span className={`followup-pill ${overdue ? 'overdue' : ''}`}>
            {overdue ? 'Follow-up due: ' : 'Follow-up: '}
            {formatDate(application.followUpDate)}
          </span>
        </div>
      )}

      <div className="app-card-footer">
        <select
          className="stage-select-mini"
          aria-label={`Change stage for ${application.company}`}
          value={application.status}
          onChange={(e) => onStageChange(application._id, e.target.value)}
        >
          {APPLICATION_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <div className="card-icon-actions">
          {application.jobUrl && (
            <a
              href={application.jobUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-ghost btn-sm"
              title="Open job posting"
            >
              <ExternalLink size={14} />
            </a>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            title="Edit application"
            onClick={() => onEdit(application)}
          >
            <Edit2 size={14} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            title="Delete application"
            onClick={() => onDelete(application)}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}
