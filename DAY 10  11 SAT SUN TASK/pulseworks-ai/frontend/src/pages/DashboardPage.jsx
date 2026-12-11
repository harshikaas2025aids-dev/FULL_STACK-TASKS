import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity as ActivityIcon,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  Paperclip,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { activityApi, taskApi } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { PriorityBadge, StatusBadge, UserAvatar } from '../components/Badges';
import { formatDate, formatRelativeTime } from '../utils/formatters';

const FILTER_TABS = [
  { key: 'all', label: 'All tasks', status: '' },
  { key: 'pending', label: 'To Do', status: 'Pending' },
  { key: 'in_progress', label: 'Doing', status: 'In Progress' },
  { key: 'completed', label: 'Done', status: 'Completed' },
];

export default function DashboardPage() {
  const { socket } = useSocket() || {};
  const [activeTab, setActiveTab] = useState('all');
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async (tabKey = activeTab) => {
    setLoading(true);
    try {
      const tab = FILTER_TABS.find((t) => t.key === tabKey);
      const [taskRes, activityRes] = await Promise.all([
        taskApi.list({
          status: tab?.status || undefined,
          limit: 12,
          sortBy: 'createdAt',
          sortOrder: 'desc',
        }),
        activityApi.list({ limit: 15 }),
      ]);
      setTasks(taskRes.tasks || []);
      setStats(taskRes.stats || { total: 0, pending: 0, inProgress: 0, completed: 0 });
      setActivities(activityRes.activities || []);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    fetchDashboardData(activeTab);
  }, [activeTab, fetchDashboardData]);

  useEffect(() => {
    if (!socket) return undefined;

    const refresh = () => fetchDashboardData(activeTab);
    const onActivity = (newActivity) => {
      setActivities((prev) => [newActivity, ...prev.slice(0, 19)]);
    };

    socket.on('task:created', refresh);
    socket.on('task:updated', refresh);
    socket.on('task:deleted', refresh);
    socket.on('activity:new', onActivity);

    return () => {
      socket.off('task:created', refresh);
      socket.off('task:updated', refresh);
      socket.off('task:deleted', refresh);
      socket.off('activity:new', onActivity);
    };
  }, [socket, activeTab, fetchDashboardData]);

  const statCards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      icon: Layers,
      accent: 'text-[#203E63] bg-[#EBF2FA]',
    },
    {
      label: 'Pending',
      value: stats.pending,
      icon: Clock,
      accent: 'text-slate-600 bg-slate-100',
    },
    {
      label: 'In Progress',
      value: stats.inProgress,
      icon: RefreshCw,
      accent: 'text-[#315B88] bg-[#EBF2FA]',
    },
    {
      label: 'Completed',
      value: stats.completed,
      icon: CheckCircle2,
      accent: 'text-[#27865F] bg-[#EAF7F1]',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#203E63]">Tasks Dashboard</h1>
          <p className="text-sm text-slate-500">
            Track team priorities, live task progress, and workspace activity.
          </p>
        </div>
        <Link to="/tasks/new" className="pw-btn-primary">
          <Plus className="h-4 w-4" />
          New Task
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="pw-card p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.label}
                </p>
                <div className={`rounded-lg p-2 ${card.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2.5 text-2xl font-bold text-[#243447]">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Main Content + Right Activity Feed */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Tasks Section */}
        <section className="space-y-4 xl:col-span-2">
          <div className="pw-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {FILTER_TABS.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                      activeTab === tab.key
                        ? 'bg-[#203E63] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <Link to="/tasks" className="text-xs font-semibold text-[#315B88] hover:underline">
                View all tasks &rarr;
              </Link>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="pw-card h-36 animate-pulse p-5">
                  <div className="h-4 w-2/3 rounded bg-slate-200" />
                  <div className="mt-3 h-3 w-full rounded bg-slate-100" />
                  <div className="mt-6 h-5 w-1/2 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : tasks.length === 0 ? (
            <div className="pw-card flex flex-col items-center justify-center px-6 py-14 text-center">
              <Layers className="h-10 w-10 text-slate-300" />
              <h3 className="mt-3 text-base font-semibold text-[#243447]">No tasks in this view</h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Create a new task to organize deliverables, upload documents, and generate AI summaries.
              </p>
              <Link to="/tasks/new" className="pw-btn-primary mt-4">
                <Plus className="h-4 w-4" />
                New Task
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {tasks.map((task) => {
                const isOverdue =
                  task.status !== 'Completed' && new Date(task.dueDate) < new Date();
                return (
                  <Link
                    key={task._id}
                    to={`/tasks/${task._id}`}
                    className="pw-card group flex flex-col justify-between p-5 transition hover:border-[#315B88]/50 hover:shadow-elevated"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="line-clamp-2 text-base font-semibold text-[#243447] group-hover:text-[#203E63]">
                          {task.title}
                        </h3>
                        <PriorityBadge priority={task.priority} />
                      </div>
                      {task.description && (
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500">
                          {task.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge status={task.status} />
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-medium ${
                            isOverdue ? 'text-[#A83232]' : 'text-slate-500'
                          }`}
                        >
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(task.dueDate)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-500">
                        {task.assignedTo ? (
                          <div className="flex items-center gap-2">
                            <UserAvatar user={task.assignedTo} size="sm" />
                            <span className="truncate font-medium text-slate-700">
                              {task.assignedTo.name}
                            </span>
                          </div>
                        ) : (
                          <span className="italic text-slate-400">Unassigned</span>
                        )}

                        {task.attachments?.length > 0 && (
                          <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            <Paperclip className="h-3 w-3" />
                            {task.attachments.length}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Activity Feed */}
        <aside className="pw-card flex h-fit flex-col p-5">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <ActivityIcon className="h-4 w-4 text-[#203E63]" />
              <h2 className="text-base font-semibold text-[#203E63]">Activity Feed</h2>
            </div>
            <span className="rounded-full bg-[#EAF7F1] px-2 py-0.5 text-[11px] font-medium text-[#27865F]">
              Live
            </span>
          </div>

          {activities.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              No workspace activity recorded yet.
            </p>
          ) : (
            <ul className="space-y-4">
              {activities.map((item) => (
                <li key={item._id} className="flex items-start gap-3">
                  <UserAvatar user={item.actor} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs leading-relaxed text-[#243447]">{item.summary}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {formatRelativeTime(item.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
