import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Shield,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { analyticsApi, getErrorMessage, userApi } from '../services/api';
import { PriorityBadge, RoleBadge, StatusBadge, UserAvatar } from '../components/Badges';
import { formatDate, formatRelativeTime } from '../utils/formatters';

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([analyticsApi.dashboard(), userApi.getAll()])
      .then(([analyticsRes, usersRes]) => {
        setAnalytics(analyticsRes);
        setUsers(usersRes.users || []);
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load admin overview')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="pw-card p-10 text-center text-sm text-slate-500">
        Loading Admin Control Center...
      </div>
    );
  }

  const summary = analytics?.summary || {};
  const activeAdmins = users.filter((u) => u.role === 'admin' && u.isActive).length;
  const activeUsers = users.filter((u) => u.isActive).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-[#203E63]" />
            <h1 className="text-2xl font-bold text-[#203E63]">Admin Control Center</h1>
          </div>
          <p className="text-sm text-slate-500">
            Workspace governance, role distribution, overdue task monitoring, and audit trail.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/users" className="pw-btn-secondary">
            <Users className="h-4 w-4" />
            Manage Users
          </Link>
          <Link to="/analytics" className="pw-btn-primary">
            <BarChart3 className="h-4 w-4" />
            Full Analytics
          </Link>
        </div>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="pw-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Active Users
          </p>
          <p className="mt-2 text-2xl font-bold text-[#203E63]">
            {activeUsers} <span className="text-sm font-normal text-slate-400">/ {users.length}</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">{activeAdmins} active admin(s)</p>
        </div>

        <div className="pw-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Workspace Tasks
          </p>
          <p className="mt-2 text-2xl font-bold text-[#243447]">{summary.totalTasks || 0}</p>
          <p className="mt-1 text-xs text-[#27865F]">
            <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />
            {summary.completionRate || 0}% completion rate
          </p>
        </div>

        <div className="pw-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            In Progress
          </p>
          <p className="mt-2 text-2xl font-bold text-[#315B88]">{summary.inProgressTasks || 0}</p>
          <p className="mt-1 text-xs text-slate-500">{summary.pendingTasks || 0} pending</p>
        </div>

        <div className="pw-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Overdue Alerts
          </p>
          <p className="mt-2 text-2xl font-bold text-[#A83232]">{summary.overdueCount || 0}</p>
          <p className="mt-1 text-xs text-slate-500">Requires immediate attention</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Members */}
        <div className="pw-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#203E63]">Registered Team Members</h2>
            <Link to="/users" className="text-xs font-semibold text-[#315B88] hover:underline">
              View all &rarr;
            </Link>
          </div>
          <ul className="divide-y divide-slate-100">
            {users.slice(0, 6).map((member) => (
              <li key={member._id} className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-3">
                  <UserAvatar user={member} size="sm" showOnline isOnline={member.isOnline} />
                  <div>
                    <p className="text-sm font-medium text-[#243447]">{member.name}</p>
                    <p className="text-xs text-slate-500">{member.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <RoleBadge role={member.role} />
                  <span
                    className={`h-2 w-2 rounded-full ${
                      member.isActive ? 'bg-[#27865F]' : 'bg-[#A83232]'
                    }`}
                    title={member.isActive ? 'Active' : 'Inactive'}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Overdue Tasks */}
        <div className="pw-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-[#A83232]" />
            <h2 className="text-base font-semibold text-[#203E63]">Overdue Task Oversight</h2>
          </div>

          {!analytics?.overdueTasks || analytics.overdueTasks.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#27865F]">No overdue tasks found.</p>
          ) : (
            <ul className="space-y-2.5">
              {analytics.overdueTasks.slice(0, 6).map((t) => (
                <li
                  key={t._id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <Link
                      to={`/tasks/${t._id}`}
                      className="block truncate text-sm font-semibold text-[#203E63] hover:underline"
                    >
                      {t.title}
                    </Link>
                    <p className="text-xs text-[#A83232]">Due {formatDate(t.dueDate)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <PriorityBadge priority={t.priority} />
                    <StatusBadge status={t.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Audit Activity */}
      <div className="pw-card p-5">
        <div className="mb-4 flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#203E63]" />
          <h2 className="text-base font-semibold text-[#203E63]">Workspace Audit Log</h2>
        </div>

        <ul className="divide-y divide-slate-100">
          {(analytics?.recentActivity || []).map((act) => (
            <li key={act._id} className="flex items-center justify-between gap-3 py-2.5">
              <div className="flex items-center gap-3">
                <UserAvatar user={act.actor} size="sm" />
                <span className="text-sm text-[#243447]">{act.summary}</span>
              </div>
              <span className="shrink-0 text-xs text-slate-400">
                {formatRelativeTime(act.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
