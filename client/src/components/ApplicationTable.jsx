import { Edit2, ExternalLink, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  APPLICATION_STATUSES,
  formatDate,
  isFollowUpOverdue,
} from '../utils/constants.js';
import { StatusBadge } from './StatusBadge.jsx';

export function ApplicationTable({ applications, onStageChange, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Company & Role</th>
            <th>Stage</th>
            <th>Priority</th>
            <th>Mode</th>
            <th>Follow-up</th>
            <th>Interviews</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => {
            const overdue = isFollowUpOverdue(app.followUpDate, app.status);
            return (
              <tr key={app._id}>
                <td>
                  <div style={{ fontWeight: 700 }}>
                    <Link to={`/applications/${app._id}`}>{app.role}</Link>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                    {app.company}
                    {app.location ? ` · ${app.location}` : ''}
                  </div>
                </td>
                <td>
                  <select
                    className="stage-select-mini"
                    aria-label={`Change stage for ${app.company}`}
                    value={app.status}
                    onChange={(e) => onStageChange(app._id, e.target.value)}
                  >
                    {APPLICATION_STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <StatusBadge type="priority" value={app.priority} />
                </td>
                <td style={{ textTransform: 'capitalize' }}>{app.workMode}</td>
                <td>
                  {app.followUpDate ? (
                    <span className={`followup-pill ${overdue ? 'overdue' : ''}`}>
                      {formatDate(app.followUpDate)}
                    </span>
                  ) : (
                    '—'
                  )}
                </td>
                <td>{app.interviews?.length || 0}</td>
                <td>
                  <div className="card-icon-actions">
                    {app.jobUrl && (
                      <a
                        href={app.jobUrl}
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
                      title="Edit"
                      onClick={() => onEdit(app)}
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      title="Delete"
                      onClick={() => onDelete(app)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
