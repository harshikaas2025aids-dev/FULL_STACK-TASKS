import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Layers,
  RefreshCw,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import toast from 'react-hot-toast';
import { analyticsApi, getErrorMessage } from '../services/api';
import { PriorityBadge, StatusBadge, UserAvatar } from '../components/Badges';
import { formatDate, formatRelativeTime } from '../utils/formatters';

const STATUS_COLORS = {
  Pending: '#64748B',
  'In Progress': '#315B88',
  Completed: '#27865F',
};

const PRIORITY_COLORS = {
  Low: '#27865F',
  Medium: '#B98227',
  High: '#A83232',
};

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi
      .dashboard()
      .then((res) => setData(res))
      .catch((err) => toast.error(getErrorMessage(err, 'Failed to load analytics')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="pw-card p-10 text-center text-sm text-slate-500">Loading analytics...</div>;
  }

  if (!data) {
    return (
      <div className="pw-card p-10 text-center text-sm text-slate-500">
        Analytics data unavailable.
      </div>
    );
  }

  const { summary, tasksByStatus, tasksByPriority, tasksByMember, overdueTasks, recentActivity, scope } =
    data;

  const kpis = [
    { label: 'Total Tasks', value: summary.totalTasks, icon: Layers, tone: 'text-[#203E63] bg-[#EBF2FA]' },
    { label: 'Pending', value: summary.pendingTasks, icon: Clock, tone: 'text-slate-600 bg-slate-100' },
    { label: 'In Progress', value: summary.inProgressTasks, icon: RefreshCw, tone: 'text-[#315B88] bg-[#EBF2FA]' },
    { label: 'Completed', value: summary.completedTasks, icon: CheckCircle2, tone: 'text-[#27865F] bg-[#EAF7F1]' },
    { label: 'Overdue Tasks', value: summary.overdueCount, icon: AlertTriangle, tone: 'text-[#A83232] bg-[#FCECEC]' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#203E63]">Workspace Analytics</h1>
          <p className="text-sm text-slate-500">
            Real-time MongoDB metrics ({scope === 'workspace' ? 'Workspace-wide view' : 'Your authorized tasks'})
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#203E63]">
          <BarChart3 className="h-4 w-4" />
          Completion Rate: {summary.completionRate}%
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="pw-card p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {kpi.label}
                </span>
                <span className={`rounded-lg p-1.5 ${kpi.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-2 text-2xl font-bold text-[#243447]">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="pw-card p-5">
          <h2 className="mb-4 text-base font-semibold text-[#203E63]">Tasks by Status</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tasksByStatus}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#243447' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {tasksByStatus.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#203E63'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="pw-card p-5">
          <h2 className="mb-4 text-base font-semibold text-[#203E63]">Tasks by Priority</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tasksByPriority}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#243447' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {tasksByPriority.map((entry) => (
                    <Cell key={entry.name} fill={PRIORITY_COLORS[entry.name] || '#315B88'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Tasks by Member & Overdue Tasks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="pw-card p-5">
          <h2 className="mb-4 text-base font-semibold text-[#203E63]">Tasks Assigned per Member</h2>
          {tasksByMember.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">No task assignments yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5">Member</th>
                    <th className="px-3 py-2.5 text-center">Total</th>
                    <th className="px-3 py-2.5 text-center">Pending</th>
                    <th className="px-3 py-2.5 text-center">In Progress</th>
                    <th className="px-3 py-2.5 text-center">Done</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tasksByMember.map((row, idx) => (
                    <tr key={row._id || `unassigned-${idx}`}>
                      <td className="px-3 py-2.5 font-medium text-[#243447]">{row.name}</td>
                      <td className="px-3 py-2.5 text-center font-semibold">{row.total}</td>
                      <td className="px-3 py-2.5 text-center text-slate-600">{row.pending}</td>
                      <td className="px-3 py-2.5 text-center text-[#315B88]">{row.inProgress}</td>
                      <td className="px-3 py-2.5 text-center text-[#27865F]">{row.completed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="pw-card p-5">
          <h2 className="mb-4 text-base font-semibold text-[#203E63]">Overdue Tasks</h2>
          {overdueTasks.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#27865F]">
              All scheduled tasks are on track — zero overdue tasks.
            </p>
          ) : (
            <ul className="space-y-3">
              {overdueTasks.map((task) => (
                <li
                  key={task._id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#A83232]/20 bg-[#FCECEC]/40 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <Link
                      to={`/tasks/${task._id}`}
                      className="block truncate text-sm font-semibold text-[#203E63] hover:underline"
                    >
                      {task.title}
                    </Link>
                    <p className="text-xs text-[#A83232]">Due {formatDate(task.dueDate)}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <PriorityBadge priority={task.priority} />
                    <StatusBadge status={task.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="pw-card p-5">
        <h2 className="mb-4 text-base font-semibold text-[#203E63]">Recent Workspace Activity</h2>
        {recentActivity.length === 0 ? (
          <p className="text-sm text-slate-400">No recent activity.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recentActivity.map((act) => (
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
        )}
      </div>
    </div>
  );
}
