import { X } from 'lucide-react';

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div className={`toast ${toast.type === 'error' ? 'error' : ''}`} role="status">
      <span>{toast.message}</span>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        style={{ color: '#fff', padding: 2 }}
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        <X size={14} />
      </button>
    </div>
  );
}
