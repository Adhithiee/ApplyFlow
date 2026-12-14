import { BellRing, LayoutGrid, RotateCcw, Search, Table } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  PRIORITIES,
  SORT_OPTIONS,
  WORK_MODES,
} from '../utils/constants.js';

export function FilterBar({
  filters,
  onFilterChange,
  onReset,
  viewMode,
  onViewModeChange,
}) {
  const hasActiveFilters =
    filters.q ||
    filters.status ||
    filters.priority ||
    filters.workMode ||
    filters.followUpDue;

  return (
    <section className="filter-bar" aria-label="Filter and search applications">
      <div className="search-box">
        <Search size={16} />
        <input
          type="search"
          className="input"
          placeholder="Search company, role, location, or notes..."
          value={filters.q}
          onChange={(e) => onFilterChange('q', e.target.value)}
        />
      </div>

      <select
        className="select filter-select"
        aria-label="Filter by stage"
        value={filters.status}
        onChange={(e) => onFilterChange('status', e.target.value)}
      >
        <option value="">All Stages</option>
        {APPLICATION_STATUSES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>

      <select
        className="select filter-select"
        aria-label="Filter by priority"
        value={filters.priority}
        onChange={(e) => onFilterChange('priority', e.target.value)}
      >
        <option value="">All Priorities</option>
        {PRIORITIES.map((p) => (
          <option key={p.value} value={p.value}>
            {p.label}
          </option>
        ))}
      </select>

      <select
        className="select filter-select"
        aria-label="Filter by work mode"
        value={filters.workMode}
        onChange={(e) => onFilterChange('workMode', e.target.value)}
      >
        <option value="">All Modes</option>
        {WORK_MODES.map((m) => (
          <option key={m.value} value={m.value}>
            {m.label}
          </option>
        ))}
      </select>

      <select
        className="select filter-select"
        aria-label="Sort applications"
        value={filters.sort}
        onChange={(e) => onFilterChange('sort', e.target.value)}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <button
        type="button"
        className={`toggle-chip ${filters.followUpDue ? 'active' : ''}`}
        onClick={() => onFilterChange('followUpDue', !filters.followUpDue)}
      >
        <BellRing size={14} />
        Follow-ups Due
      </button>

      {hasActiveFilters && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={onReset}>
          <RotateCcw size={14} />
          Reset
        </button>
      )}

      <div className="view-switcher" role="group" aria-label="View mode">
        <button
          type="button"
          className={viewMode === 'board' ? 'active' : ''}
          onClick={() => onViewModeChange('board')}
        >
          <LayoutGrid size={14} />
          Board
        </button>
        <button
          type="button"
          className={viewMode === 'table' ? 'active' : ''}
          onClick={() => onViewModeChange('table')}
        >
          <Table size={14} />
          Table
        </button>
      </div>
    </section>
  );
}
