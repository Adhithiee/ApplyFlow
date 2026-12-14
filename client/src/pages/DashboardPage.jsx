import { useState } from 'react';
import { ApplicationTable } from '../components/ApplicationTable.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { FilterBar } from '../components/FilterBar.jsx';
import { PipelineBoard } from '../components/PipelineBoard.jsx';
import { StatsOverview } from '../components/StatsOverview.jsx';

export function DashboardPage({
  applications,
  stats,
  filters,
  loading,
  error,
  onFilterChange,
  onResetFilters,
  onRefresh,
  onOpenCreate,
  onOpenEdit,
  onStageChange,
  onDeleteApplication,
}) {
  const [viewMode, setViewMode] = useState('board');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await onDeleteApplication(deleteTarget._id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <StatsOverview stats={stats} />

      <FilterBar
        filters={filters}
        onFilterChange={onFilterChange}
        onReset={onResetFilters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {error && (
        <div className="alert-error" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onRefresh}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="empty-state">Loading your application pipeline...</div>
      ) : applications.length === 0 ? (
        <div className="empty-state">
          <h3 style={{ marginTop: 0 }}>No job applications match your view</h3>
          <p style={{ marginBottom: 16 }}>
            Add your first application or reset your active filters to see all tracked roles.
          </p>
          <button type="button" className="btn btn-primary" onClick={onOpenCreate}>
            + Add Job Application
          </button>
        </div>
      ) : viewMode === 'board' ? (
        <PipelineBoard
          applications={applications}
          onStageChange={onStageChange}
          onEdit={onOpenEdit}
          onDelete={setDeleteTarget}
        />
      ) : (
        <ApplicationTable
          applications={applications}
          onStageChange={onStageChange}
          onEdit={onOpenEdit}
          onDelete={setDeleteTarget}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Application"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.role}" at ${deleteTarget.company}?`
            : ''
        }
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
