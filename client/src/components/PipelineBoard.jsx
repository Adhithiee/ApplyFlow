import { APPLICATION_STATUSES } from '../utils/constants.js';
import { ApplicationCard } from './ApplicationCard.jsx';
import { StatusBadge } from './StatusBadge.jsx';

export function PipelineBoard({ applications, onStageChange, onEdit, onDelete }) {
  const grouped = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s.value, []]));
  applications.forEach((app) => {
    if (grouped[app.status]) {
      grouped[app.status].push(app);
    }
  });

  return (
    <div className="board-scroll">
      <div className="board-grid">
        {APPLICATION_STATUSES.map((stage) => {
          const items = grouped[stage.value];
          return (
            <section key={stage.value} className="board-column">
              <div className="board-column-header">
                <div className="board-column-title">
                  <StatusBadge type="status" value={stage.value} />
                </div>
                <span className="column-count">{items.length}</span>
              </div>

              <div className="column-cards">
                {items.length === 0 ? (
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: '8px 0' }}>
                    No applications
                  </p>
                ) : (
                  items.map((app) => (
                    <ApplicationCard
                      key={app._id}
                      application={app}
                      onStageChange={onStageChange}
                      onEdit={onEdit}
                      onDelete={onDelete}
                    />
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
