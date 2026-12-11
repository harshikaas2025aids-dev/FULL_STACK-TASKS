import {
  Calendar,
  CheckCircle2,
  Clock,
  PlayCircle,
  Trash2,
  AlertCircle,
  Check,
} from "lucide-react";

function TaskCard({
  task,
  // Fallback props for backward compatibility
  id: propId,
  title: propTitle,
  description: propDescription,
  priority: propPriority,
  status: propStatus,
  dueDate: propDueDate,
  onStatusChange,
  onToggleComplete,
  onDeleteRequest,
}) {
  // Support both object prop <TaskCard task={task} /> and individual props <TaskCard title="..." />
  const currentTask = task || {
    id: propId || "temp-id",
    title: propTitle || "Untitled Task",
    description: propDescription || "",
    priority: propPriority || "Medium",
    status: propStatus || "Pending",
    dueDate: propDueDate || "",
  };

  const { id, title, description, priority = "Medium", status = "Pending", dueDate } = currentTask;

  const isCompleted = status === "Completed";

  // Priority badge styling
  const priorityConfig = {
    High: {
      label: "High Priority",
      className: "bg-rose-50 text-rose-700 border-rose-200",
      dot: "bg-rose-500",
    },
    Medium: {
      label: "Medium Priority",
      className: "bg-amber-50 text-amber-700 border-amber-200",
      dot: "bg-amber-500",
    },
    Low: {
      label: "Low Priority",
      className: "bg-slate-100 text-slate-700 border-slate-200",
      dot: "bg-slate-400",
    },
  };

  const priorityStyle = priorityConfig[priority] || priorityConfig.Medium;

  // Status badge styling
  const statusConfig = {
    Completed: {
      label: "Completed",
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
      icon: CheckCircle2,
    },
    "In Progress": {
      label: "In Progress",
      className: "bg-blue-50 text-blue-700 border-blue-200",
      icon: PlayCircle,
    },
    Pending: {
      label: "Pending",
      className: "bg-amber-50 text-amber-700 border-amber-200",
      icon: Clock,
    },
  };

  const currentStatusStyle = statusConfig[status] || statusConfig.Pending;
  const StatusIcon = currentStatusStyle.icon;

  // Format date nicely
  const formatDisplayDate = (dateString) => {
    if (!dateString) return "No due date";
    try {
      const parts = dateString.split("-");
      if (parts.length === 3) {
        const date = new Date(parts[0], parts[1] - 1, parts[2]);
        return date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
      }
      return dateString;
    } catch {
      return dateString;
    }
  };

  // Check if due date is overdue
  const isOverdue = () => {
    if (!dueDate || isCompleted) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [y, m, d] = dueDate.split("-");
    const due = new Date(y, m - 1, d);
    return due < today;
  };

  return (
    <div
      className={`group relative rounded-2xl bg-white border border-slate-200 p-5 shadow-xs transition-all duration-200 hover:shadow-md hover:border-slate-300 flex flex-col justify-between ${
        isCompleted ? "bg-slate-50/60 opacity-90" : ""
      }`}
    >
      <div>
        {/* Top Bar: Priority Badge, Status Badge & Delete */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${priorityStyle.className}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${priorityStyle.dot}`} />
              {priority}
            </span>

            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${currentStatusStyle.className}`}
            >
              <StatusIcon className="w-3.5 h-3.5" />
              {status}
            </span>
          </div>

          {onDeleteRequest && (
            <button
              onClick={() => onDeleteRequest(currentTask)}
              title="Delete Task"
              className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-1.5 rounded-lg transition-colors cursor-pointer"
              aria-label={`Delete task ${title}`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Task Title & Quick Complete Checkbox */}
        <div className="flex items-start gap-3 mt-1">
          {onToggleComplete ? (
            <button
              type="button"
              onClick={() => onToggleComplete(id)}
              title={isCompleted ? "Mark as Incomplete" : "Mark as Completed"}
              className={`mt-0.5 shrink-0 w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-150 cursor-pointer ${
                isCompleted
                  ? "bg-emerald-600 border-emerald-600 text-white shadow-xs"
                  : "border-slate-300 hover:border-indigo-500 bg-white"
              }`}
            >
              {isCompleted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </button>
          ) : (
            <div
              className={`mt-0.5 shrink-0 w-5 h-5 rounded-md border flex items-center justify-center ${
                isCompleted
                  ? "bg-emerald-600 border-emerald-600 text-white shadow-xs"
                  : "border-slate-300 bg-white"
              }`}
            >
              {isCompleted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </div>
          )}

          <div className="flex-1 min-w-0">
            <h3
              className={`text-base font-semibold leading-snug transition-colors break-words ${
                isCompleted
                  ? "line-through text-slate-400"
                  : "text-slate-800 group-hover:text-indigo-600"
              }`}
            >
              {title}
            </h3>

            {description && (
              <p
                className={`text-sm mt-1.5 line-clamp-2 leading-relaxed ${
                  isCompleted ? "text-slate-400" : "text-slate-600"
                }`}
              >
                {description}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Info Bar: Due Date and Status Selector */}
      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
        <div
          className={`flex items-center gap-1.5 text-xs font-medium ${
            isOverdue()
              ? "text-rose-600 font-semibold"
              : isCompleted
              ? "text-slate-400"
              : "text-slate-500"
          }`}
          title={isOverdue() ? "Task is overdue!" : "Due date"}
        >
          {isOverdue() ? (
            <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
          ) : (
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
          )}
          <span>{formatDisplayDate(dueDate)}</span>
          {isOverdue() && (
            <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.2 bg-rose-100 text-rose-700 rounded-sm">
              Overdue
            </span>
          )}
        </div>

        {/* Change Status Dropdown */}
        {onStatusChange && (
          <div className="flex items-center gap-1 text-xs">
            <label htmlFor={`status-select-${id}`} className="sr-only">
              Change Status
            </label>
            <select
              id={`status-select-${id}`}
              value={status}
              onChange={(e) => onStatusChange(id, e.target.value)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all cursor-pointer hover:bg-slate-100"
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        )}
      </div>
    </div>
  );
}

export default TaskCard;
