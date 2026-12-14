import { Briefcase, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Navbar({ apiStatus, onAddClick }) {
  const isOnline = apiStatus === 'ok';
  const isOffline = apiStatus === 'offline';

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-icon">
            <Briefcase size={18} />
          </span>
          <span>ApplyFlow</span>
        </Link>

        <div className="navbar-actions">
          <span className="health-pill" title="Backend & MongoDB connection status">
            <span
              className={`health-dot ${isOnline ? 'online' : isOffline ? 'offline' : ''}`}
            />
            {isOnline ? 'API Connected' : isOffline ? 'API Offline' : 'Checking API...'}
          </span>

          <button type="button" className="btn btn-primary" onClick={onAddClick}>
            <Plus size={16} />
            New Application
          </button>
        </div>
      </div>
    </header>
  );
}
