import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { getErrorMessage, taskApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PriorityBadge, StatusBadge, UserAvatar } from '../components/Badges';
import { formatDate } from '../utils/formatters';

export default function TaskListPage() {
  const { user, isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [priority, setPriority] = useState(searchParams.get('priority') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'createdAt');
  const [sortOrder, setSortOrder] = useState(searchParams.get('sortOrder') || 'desc');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    setSearch(urlSearch);
  }, [searchParams]);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await taskApi.list({
        search: search.trim() || undefined,
        status: status || undefined,
        priority: priority || undefined,
        sortBy,
        sortOrder,
        page,
        limit: 10,
      });
      setTasks(res.tasks || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to load tasks'));
    } finally {
      setLoading(false);
    }
  }, [search, status, priority, sortBy, sortOrder, page]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await taskApi.update(taskId, { status: newStatus });
      toast.success(`Task moved to ${newStatus}`);
      loadTasks();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update status'));
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    try {
      await taskApi.remove(task._id);
      toast.success('Task deleted');
      loadTasks();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to delete task'));
    }
  };

  const applySearch = (e) => {
    e.preventDefault();
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (search.trim()) next.set('search', search.trim());
    else next.delete('search');
    setSearchParams(next);
    loadTasks();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#203E63]">Task Directory</h1>
          <p className="text-sm text-slate-500">
            Search, filter, sort, and manage tasks across your workspace.
          </p>
        </div>
        <Link to="/tasks/new" className="pw-btn-primary">
          <Plus className="h-4 w-4" />
          New Task
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="pw-card p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          <form onSubmit={applySearch} className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search tasks by title..."
              className="pw-input pl-9"
            />
          </form>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="pw-input"
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              setPage(1);
            }}
            className="pw-input"
            aria-label="Filter by priority"
          >
            <option value="">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>

          <select
            value={`${sortBy}:${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split(':');
              setSortBy(field);
              setSortOrder(order);
              setPage(1);
            }}
            className="pw-input"
            aria-label="Sort tasks"
          >
            <option value="createdAt:desc">Newest First</option>
            <option value="dueDate:asc">Due Date (Earliest)</option>
            <option value="dueDate:desc">Due Date (Latest)</option>
            <option value="priority:desc">Priority (High &rarr; Low)</option>
            <option value="priority:asc">Priority (Low &rarr; High)</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="pw-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Task</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Priority</th>
                <th className="px-4 py-3.5">Assignee</th>
                <th className="px-4 py-3.5">Due Date</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                    Loading tasks...
                  </td>
                </tr>
              ) : tasks.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-400">
                    No tasks match your current filters.
                  </td>
                </tr>
              ) : (
                tasks.map((task) => {
                  const canDelete = isAdmin || task.createdBy?._id === user?._id;
                  return (
                    <tr key={task._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <Link
                          to={`/tasks/${task._id}`}
                          className="font-semibold text-[#203E63] hover:underline"
                        >
                          {task.title}
                        </Link>
                        {task.attachments?.length > 0 && (
                          <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                            {task.attachments.length} file
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={task.status} />
                          <select
                            value={task.status}
                            onChange={(e) => handleStatusChange(task._id, e.target.value)}
                            className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-xs text-slate-600 focus:border-[#315B88] focus:outline-none"
                            aria-label={`Change status for ${task.title}`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                          </select>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <PriorityBadge priority={task.priority} />
                      </td>
                      <td className="px-4 py-3.5">
                        {task.assignedTo ? (
                          <div className="flex items-center gap-2">
                            <UserAvatar user={task.assignedTo} size="sm" />
                            <span className="text-xs font-medium text-slate-700">
                              {task.assignedTo.name}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs italic text-slate-400">Unassigned</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {formatDate(task.dueDate)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/tasks/${task._id}`}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#203E63]"
                            title="View details"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/tasks/${task._id}/edit`}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#203E63]"
                            title="Edit task"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Link>
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDelete(task)}
                              className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-[#A83232]"
                              title="Delete task"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/50 px-5 py-3 text-xs text-slate-600">
          <span>
            Showing page <strong>{pagination.page}</strong> of{' '}
            <strong>{pagination.totalPages}</strong> ({pagination.total} tasks)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="pw-btn-secondary px-2.5 py-1.5 text-xs"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="pw-btn-secondary px-2.5 py-1.5 text-xs"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
