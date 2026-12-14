import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ApplicationFormModal } from './components/ApplicationFormModal.jsx';
import { Navbar } from './components/Navbar.jsx';
import { Toast } from './components/Toast.jsx';
import { useApplications } from './hooks/useApplications.js';
import { ApplicationDetailPage } from './pages/ApplicationDetailPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { api } from './services/api.js';

export default function App() {
  const {
    applications,
    stats,
    filters,
    loading,
    error,
    updateFilter,
    resetFilters,
    refresh,
  } = useApplications();

  const [apiStatus, setApiStatus] = useState('checking');
  const [modalState, setModalState] = useState({ open: false, data: null });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [detailVersion, setDetailVersion] = useState(0);

  const notify = (message, type = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    api
      .getHealth()
      .then((res) => {
        setApiStatus(res.data?.database === 'connected' ? 'ok' : 'offline');
      })
      .catch(() => setApiStatus('offline'));
  }, []);

  const handleSaveApplication = async (payload) => {
    setSaving(true);
    try {
      if (modalState.data?._id) {
        await api.updateApplication(modalState.data._id, payload);
        notify('Application updated');
      } else {
        await api.createApplication(payload);
        notify('Application added to pipeline');
      }
      setModalState({ open: false, data: null });
      setDetailVersion((v) => v + 1);
      await refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleStageChange = async (id, nextStatus) => {
    try {
      await api.updateApplication(id, { status: nextStatus });
      notify(`Moved to ${nextStatus}`);
      await refresh();
    } catch (err) {
      notify(err.message || 'Failed to update stage', 'error');
    }
  };

  const handleDeleteApplication = async (id) => {
    try {
      await api.deleteApplication(id);
      notify('Application deleted');
      await refresh();
    } catch (err) {
      notify(err.message || 'Failed to delete application', 'error');
    }
  };

  return (
    <div className="app-shell">
      <Navbar
        apiStatus={apiStatus}
        onAddClick={() => setModalState({ open: true, data: null })}
      />

      <main className="main-content">
        <div className="container">
          <Routes>
            <Route
              path="/"
              element={
                <DashboardPage
                  applications={applications}
                  stats={stats}
                  filters={filters}
                  loading={loading}
                  error={error}
                  onFilterChange={updateFilter}
                  onResetFilters={resetFilters}
                  onRefresh={refresh}
                  onOpenCreate={() => setModalState({ open: true, data: null })}
                  onOpenEdit={(app) => setModalState({ open: true, data: app })}
                  onStageChange={handleStageChange}
                  onDeleteApplication={handleDeleteApplication}
                />
              }
            />
            <Route
              path="/applications/:id"
              element={
                <ApplicationDetailPage
                  onEditRequest={(app) => setModalState({ open: true, data: app })}
                  onDataChanged={refresh}
                  onNotify={notify}
                  refreshVersion={detailVersion}
                />
              }
            />
          </Routes>
        </div>
      </main>

      <ApplicationFormModal
        open={modalState.open}
        initialData={modalState.data}
        busy={saving}
        onSubmit={handleSaveApplication}
        onClose={() => setModalState({ open: false, data: null })}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
