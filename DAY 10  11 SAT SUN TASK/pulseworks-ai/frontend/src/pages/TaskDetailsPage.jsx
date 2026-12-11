import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Edit3,
  ExternalLink,
  FileText,
  Loader2,
  MessageSquareText,
  Paperclip,
  Send,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { aiApi, getErrorMessage, taskApi, uploadApi, userApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PriorityBadge, StatusBadge, UserAvatar } from '../components/Badges';
import { formatDate, formatDateTime, formatFileSize } from '../utils/formatters';

export default function TaskDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const [task, setTask] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState('');

  const [question, setQuestion] = useState('');
  const [qaLoading, setQaLoading] = useState(false);
  const [qaError, setQaError] = useState('');
  const [qaResult, setQaResult] = useState(null);

  const [uploading, setUploading] = useState(false);

  const fetchTask = useCallback(async () => {
    try {
      const res = await taskApi.get(id);
      setTask(res.task);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to load task details'));
      navigate('/tasks');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchTask();
    if (isAdmin) {
      userApi
        .getMembers()
        .then((res) => setMembers(res.members || []))
        .catch(() => {});
    }
  }, [fetchTask, isAdmin]);

  const handleStatusChange = async (newStatus) => {
    try {
      const res = await taskApi.update(id, { status: newStatus });
      setTask(res.task);
      toast.success(`Status updated to ${newStatus}`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to update status'));
    }
  };

  const handleAssign = async (assignedTo) => {
    try {
      const res = await taskApi.assign(id, assignedTo || null);
      setTask(res.task);
      toast.success(res.message || 'Task assignment updated');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to assign task'));
    }
  };

  const handleDeleteTask = async () => {
    if (!window.confirm(`Permanently delete "${task.title}"?`)) return;
    try {
      await taskApi.remove(id);
      toast.success('Task deleted');
      navigate('/tasks');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to delete task'));
    }
  };

  const handleUploadAttachment = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    setUploading(true);
    try {
      const res = await uploadApi.uploadAttachment(id, file);
      setTask(res.task);
      toast.success('Attachment uploaded');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Upload failed'));
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    if (!window.confirm('Remove this attachment?')) return;
    try {
      const res = await uploadApi.deleteAttachment(id, attachmentId);
      setTask(res.task);
      toast.success('Attachment removed');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to remove attachment'));
    }
  };

  const handleSummarize = async () => {
    setSummaryError('');
    setSummaryLoading(true);
    try {
      const res = await aiApi.summarize(id);
      setTask((prev) => ({ ...prev, aiSummary: res.summary }));
      toast.success('AI summary generated');
    } catch (error) {
      setSummaryError(getErrorMessage(error, 'Failed to generate AI summary'));
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleAskDocuments = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setQaError('');
    setQaLoading(true);
    try {
      const res = await aiApi.askDocuments(id, question.trim());
      setQaResult(res);
    } catch (error) {
      setQaError(getErrorMessage(error, 'Failed to answer document question'));
    } finally {
      setQaLoading(false);
    }
  };

  if (loading || !task) {
    return (
      <div className="pw-card flex items-center justify-center p-12 text-sm text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#203E63]" />
        Loading task details...
      </div>
    );
  }

  const canDeleteTask = isAdmin || task.createdBy?._id === user?._id;

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/tasks"
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
            </div>
            <h1 className="mt-1.5 text-2xl font-bold text-[#203E63]">{task.title}</h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={task.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="pw-input w-auto py-2 text-sm"
            aria-label="Update task status"
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <Link to={`/tasks/${id}/edit`} className="pw-btn-secondary">
            <Edit3 className="h-4 w-4" />
            Edit
          </Link>

          {canDeleteTask && (
            <button
              type="button"
              onClick={handleDeleteTask}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#A83232]/30 bg-[#FCECEC] px-3.5 py-2 text-sm font-medium text-[#A83232] hover:bg-red-100"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Main Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Description */}
          <div className="pw-card p-6">
            <h2 className="text-base font-semibold text-[#203E63]">Task Description</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#243447]">
              {task.description || 'No description provided for this task.'}
            </p>
          </div>

          {/* Attachments */}
          <div className="pw-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Paperclip className="h-4 w-4 text-[#203E63]" />
                <h2 className="text-base font-semibold text-[#203E63]">
                  Attachments ({task.attachments?.length || 0})
                </h2>
              </div>

              <label className="pw-btn-secondary cursor-pointer py-1.5 text-xs">
                {uploading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-3.5 w-3.5" />
                    Upload File (PNG/JPG/PDF, 5MB)
                  </>
                )}
                <input
                  type="file"
                  accept=".png,.jpg,.jpeg,.pdf"
                  onChange={handleUploadAttachment}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>

            {!task.attachments || task.attachments.length === 0 ? (
              <p className="mt-4 rounded-lg border border-dashed border-slate-200 bg-[#F4F6FA] p-6 text-center text-xs text-slate-500">
                No files attached yet. Upload PNG, JPG, JPEG, or PDF documents (up to 5 MB).
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {task.attachments.map((att) => {
                  const canRemove =
                    isAdmin ||
                    att.uploadedBy?._id === user?._id ||
                    att.uploadedBy === user?._id;
                  return (
                    <li
                      key={att._id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-[#F4F6FA]/60 px-4 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EBF2FA] text-[#203E63]">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#243447]">
                            {att.originalName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {formatFileSize(att.size)} &bull; {att.mimeType}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <a
                          href={att.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-[#203E63] hover:bg-slate-50"
                        >
                          Open
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        {canRemove && (
                          <button
                            type="button"
                            onClick={() => handleDeleteAttachment(att._id)}
                            className="rounded-md p-1.5 text-slate-500 hover:bg-red-50 hover:text-[#A83232]"
                            title="Remove attachment"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Ask Your Documents Panel */}
          <div className="pw-card p-6">
            <div className="flex items-center gap-2">
              <MessageSquareText className="h-4 w-4 text-[#203E63]" />
              <h2 className="text-base font-semibold text-[#203E63]">Ask Your Documents</h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Ask grounded questions using only authorized attachments uploaded to this task.
            </p>

            <form onSubmit={handleAskDocuments} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g., What deadline or compliance items are mentioned in the attached PDF?"
                className="pw-input flex-1"
              />
              <button
                type="submit"
                disabled={qaLoading || !question.trim()}
                className="pw-btn-primary shrink-0"
              >
                {qaLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Ask
                  </>
                )}
              </button>
            </form>

            {qaError && (
              <div className="mt-3 rounded-lg border border-[#A83232]/30 bg-[#FCECEC] p-3 text-xs text-[#A83232]">
                {qaError}
              </div>
            )}

            {qaResult && (
              <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-[#F4F6FA] p-4">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#243447]">
                  {qaResult.answer}
                </p>

                {qaResult.sources && qaResult.sources.length > 0 && (
                  <div className="border-t border-slate-200 pt-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      Source Documents
                    </p>
                    <ul className="mt-2 space-y-1.5">
                      {qaResult.sources.map((src, idx) => (
                        <li key={idx} className="text-xs text-slate-600">
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#315B88] hover:underline"
                          >
                            {src.name}
                          </a>
                          {src.excerpt && (
                            <span className="ml-1.5 text-slate-500">— {src.excerpt}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Metadata & AI Summary */}
        <div className="space-y-6">
          {/* AI Summary Panel */}
          <div className="pw-card border-t-4 border-t-[#203E63] p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#203E63]" />
                <h2 className="text-base font-semibold text-[#203E63]">AI Summary</h2>
              </div>
              <button
                type="button"
                onClick={handleSummarize}
                disabled={summaryLoading}
                className="pw-btn-primary px-3 py-1.5 text-xs"
              >
                {summaryLoading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Summarising...
                  </>
                ) : (
                  'Summarise'
                )}
              </button>
            </div>

            {summaryError && (
              <div className="mt-3 rounded-lg border border-[#A83232]/30 bg-[#FCECEC] p-3 text-xs text-[#A83232]">
                {summaryError}
              </div>
            )}

            {task.aiSummary?.text ? (
              <div className="mt-4 rounded-lg bg-[#F4F6FA] p-4">
                <p className="whitespace-pre-wrap text-xs leading-relaxed text-[#243447]">
                  {task.aiSummary.text}
                </p>
                {task.aiSummary.generatedAt && (
                  <p className="mt-2.5 text-[11px] text-slate-400">
                    Generated {formatDateTime(task.aiSummary.generatedAt)} via{' '}
                    {task.aiSummary.provider || 'AI'}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-500">
                Click <strong>Summarise</strong> to generate a concise executive summary of this task.
              </p>
            )}
          </div>

          {/* Task Metadata */}
          <div className="pw-card space-y-4 p-6">
            <h2 className="text-base font-semibold text-[#203E63]">Details</h2>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs font-medium text-slate-400">Created By</p>
                <div className="mt-1 flex items-center gap-2">
                  <UserAvatar user={task.createdBy} size="sm" />
                  <span className="font-medium text-[#243447]">
                    {task.createdBy?.name || 'Unknown'}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400">Assigned To</p>
                {isAdmin ? (
                  <div className="mt-1 flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-slate-400" />
                    <select
                      value={task.assignedTo?._id || ''}
                      onChange={(e) => handleAssign(e.target.value)}
                      className="pw-input py-1.5 text-xs"
                      aria-label="Assign task"
                    >
                      <option value="">Unassigned</option>
                      {members.map((m) => (
                        <option key={m._id} value={m._id}>
                          {m.name} ({m.role})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : task.assignedTo ? (
                  <div className="mt-1 flex items-center gap-2">
                    <UserAvatar user={task.assignedTo} size="sm" />
                    <span className="font-medium text-[#243447]">{task.assignedTo.name}</span>
                  </div>
                ) : (
                  <p className="mt-1 text-xs italic text-slate-400">Unassigned</p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1 text-xs text-slate-600">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span>Due: {formatDate(task.dueDate)}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Clock className="h-4 w-4 text-slate-400" />
                <span>Created: {formatDateTime(task.createdAt)}</span>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Clock className="h-4 w-4 text-slate-400" />
                <span>Updated: {formatDateTime(task.updatedAt)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
