import { useState } from 'react';
import { GraduationCap, LayoutDashboard, LogOut, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Students', icon: Users },
];

const Layout = ({ activePage, onNavigate, pageTitle, pageSubtitle, onAddStudent, children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();

  const handleNavClick = (pageId) => {
    onNavigate(pageId);
    setSidebarOpen(false);
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={22} />
          </div>
          <div>
            <h1 className="brand-title">EduPortal</h1>
            <p className="brand-subtitle">Student Management</p>
          </div>
        </div>

        <nav className="nav-list" aria-label="Primary Navigation">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`nav-item ${activePage === id ? 'active' : ''}`}
              onClick={() => handleNavClick(id)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-summary">
            <strong className="user-name">{user?.name || 'Portal User'}</strong>
            <div className="muted-text">{user?.email}</div>
            <span className="badge active" style={{ marginTop: '6px' }}>
              {user?.role || 'Staff'}
            </span>
          </div>
          <button type="button" className="btn btn-secondary logout-btn" onClick={logout}>
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <Navbar
          title={pageTitle}
          subtitle={pageSubtitle}
          onMenuClick={() => setSidebarOpen((prev) => !prev)}
          onAddStudent={onAddStudent}
        />
        <main className="content-wrap">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
