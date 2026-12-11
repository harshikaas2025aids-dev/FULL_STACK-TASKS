import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  CheckSquare,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Settings,
  Shield,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { RoleBadge, UserAvatar } from '../components/Badges';

export function BrandMark({ light = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-lg font-bold shadow-sm ${
          light ? 'bg-white text-[#203E63]' : 'bg-[#203E63] text-white'
        }`}
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M4 12h4l3-7 4 14 3-7h2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="leading-tight">
        <span className={`text-base font-bold tracking-tight ${light ? 'text-white' : 'text-[#203E63]'}`}>
          PulseWorks
        </span>
        <span
          className={`ml-1 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
            light ? 'bg-white/20 text-white' : 'bg-[#315B88] text-white'
          }`}
        >
          AI
        </span>
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  const { user, isAdmin, logout } = useAuth();
  const { unreadNotifications } = useSocket() || {};
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleGlobalSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/tasks?search=${encodeURIComponent(q)}` : '/tasks');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const primaryNav = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/tasks', label: 'Tasks', icon: CheckSquare },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/chat', label: 'Team Chat', icon: MessageSquare },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifications },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const adminNav = [
    { to: '/admin', label: 'Admin', icon: Shield },
    { to: '/users', label: 'User Management', icon: Users },
  ];

  const navLinkClass = ({ isActive }) =>
    `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
      isActive
        ? 'bg-[#203E63] text-white shadow-sm'
        : 'text-slate-600 hover:bg-slate-100 hover:text-[#203E63]'
    }`;

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-[#243447]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="flex h-16 items-center justify-between gap-4 px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Toggle navigation"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/dashboard" className="shrink-0">
              <BrandMark />
            </Link>
            {user?.workspace?.name && (
              <span className="hidden rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 md:inline-block">
                {user.workspace.name}
              </span>
            )}
          </div>

          {/* Search Field */}
          <form onSubmit={handleGlobalSearch} className="hidden max-w-md flex-1 sm:block">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks by title or keyword..."
                className="w-full rounded-lg border border-slate-200 bg-[#F4F6FA] py-2 pl-9 pr-4 text-sm text-[#243447] placeholder:text-slate-400 focus:border-[#315B88] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#315B88]/20"
              />
            </div>
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/tasks/new"
              className="hidden items-center gap-1.5 rounded-lg bg-[#203E63] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#315B88] sm:inline-flex"
            >
              <Plus className="h-4 w-4" />
              New Task
            </Link>

            <Link
              to="/notifications"
              className="relative rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-[#203E63]"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadNotifications > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#A83232] px-1 text-[10px] font-bold text-white">
                  {unreadNotifications > 99 ? '99+' : unreadNotifications}
                </span>
              )}
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left transition hover:bg-slate-50"
              >
                <UserAvatar user={user} size="sm" showOnline isOnline />
                <div className="hidden md:block">
                  <p className="text-xs font-semibold text-[#243447] leading-tight">{user?.name}</p>
                  <p className="text-[11px] text-slate-500 capitalize">{user?.role}</p>
                </div>
              </button>

              {profileMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-elevated"
                  onMouseLeave={() => setProfileMenuOpen(false)}
                >
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="text-sm font-semibold text-[#243447] truncate">{user?.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                    <div className="mt-1.5">
                      <RoleBadge role={user?.role} />
                    </div>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    <UserIcon className="h-4 w-4 text-slate-500" />
                    My Profile
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                  >
                    <Settings className="h-4 w-4 text-slate-500" />
                    Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#A83232] hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Mobile Backdrop */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-slate-900/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Left Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-20 mt-16 w-60 transform border-r border-slate-200 bg-white px-3 py-5 transition-transform lg:static lg:mt-0 lg:min-h-[calc(100vh-4rem)] lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex h-full flex-col justify-between">
            <div className="space-y-6">
              <div>
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Workspace
                </p>
                <nav className="space-y-1">
                  {primaryNav.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setSidebarOpen(false)}
                        className={navLinkClass}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4" />
                          {item.label}
                        </span>
                        {item.badge > 0 && (
                          <span className="rounded-full bg-[#A83232] px-2 py-0.5 text-[10px] font-bold text-white">
                            {item.badge}
                          </span>
                        )}
                      </NavLink>
                    );
                  })}
                </nav>
              </div>

              {isAdmin && (
                <div>
                  <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Administration
                  </p>
                  <nav className="space-y-1">
                    {adminNav.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          onClick={() => setSidebarOpen(false)}
                          className={navLinkClass}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="h-4 w-4" />
                            {item.label}
                          </span>
                        </NavLink>
                      );
                    })}
                  </nav>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F4F6FA] p-3.5">
              <p className="text-xs font-semibold text-[#203E63]">PulseWorks AI Ready</p>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                Open any task to generate AI summaries or ask grounded questions on attached PDFs.
              </p>
              <Link
                to="/tasks/new"
                onClick={() => setSidebarOpen(false)}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#203E63] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#315B88]"
              >
                <Plus className="h-3.5 w-3.5" />
                Create Task
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Page Content */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
