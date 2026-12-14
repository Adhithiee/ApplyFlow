export function StatusBadge({ type = 'status', value }) {
  if (!value) return null;

  const classMap = {
    status: `badge badge-${value}`,
    priority: `badge badge-priority-${value}`,
    outcome: `badge badge-outcome-${value}`,
  };

  return <span className={classMap[type] || 'badge'}>{value}</span>;
}
