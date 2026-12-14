import { useCallback, useEffect, useState } from 'react';
import { api } from '../services/api.js';

export const DEFAULT_FILTERS = {
  q: '',
  status: '',
  priority: '',
  workMode: '',
  followUpDue: false,
  sort: 'newest',
};

export function useApplications() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(filters.q);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.q]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [listRes, statsRes] = await Promise.all([
        api.listApplications({ ...filters, q: debouncedQuery, limit: 100 }),
        api.getStats(),
      ]);
      setApplications(listRes.data || []);
      setStats(statsRes.data || null);
    } catch (err) {
      setError(err.message || 'Unable to load applications');
    } finally {
      setLoading(false);
    }
  }, [
    debouncedQuery,
    filters.status,
    filters.priority,
    filters.workMode,
    filters.followUpDue,
    filters.sort,
  ]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  return {
    applications,
    stats,
    filters,
    loading,
    error,
    updateFilter,
    resetFilters,
    refresh: fetchData,
  };
}
