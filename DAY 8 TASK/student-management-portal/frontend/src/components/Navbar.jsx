import { LogOut, Menu, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStudents } from '../context/StudentContext';

const Navbar = ({ title, subtitle, onMenuClick, onAddStudent }) => {
  const { health } = useStudents();
  const { logout } = useAuth();

  const isApiOnline = health.status === 'ok';
  const isDbConnected = health.database === 'connected';

  const statusLabel = !isApiOnline
    ? 'API Offline'
    : isDbConnected
      ? 'API & DB Connected'
      : 'API Online (DB Disconnected)';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="menu-btn"
          onClick={onMenuClick}
          aria-label="Toggle navigation"
        >
          <Menu size={20} />
        </button>
        <div>
          <h2 className="page-heading">{title}</h2>
          {subtitle && <p className="page-subheading">{subtitle}</p>}
        </div>
      </div>

      <div className="topbar-actions">
        <span className={`status-pill ${isApiOnline ? 'online' : 'offline'}`}>
          <span className="status-dot" />
          {statusLabel}
        </span>

        <button type="button" className="btn btn-primary" onClick={onAddStudent}>
          <Plus size={17} />
          <span>Add Student</span>
        </button>

        <button
          type="button"
          className="btn-icon"
          onClick={logout}
          title="Sign Out"
          aria-label="Sign Out"
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;
