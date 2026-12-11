import TaskCard from "./TaskCard";
import { PlusCircle, SearchX, CheckCircle, RotateCcw } from "lucide-react";

function TaskList({
  tasks = [],
  onStatusChange,
  onToggleComplete,
  onDeleteRequest,
  onOpenAddTask,
  onClearFilters,
  hasFiltersActive = false,
}) {
  if (tasks.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center my-6 flex flex-col items-center justify-center max-w-md mx-auto">
        <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
          {hasFiltersActive ? (
            <SearchX className="w-7 h-7 text-indigo-500" />
          ) : (
            <CheckCircle className="w-7 h-7 text-indigo-500" />
          )}
        </div>

        <h3 className="text-lg font-bold text-slate-800">
          {hasFiltersActive ? "No matching tasks found" : "No tasks available"}
        </h3>

        <p className="text-sm text-slate-500 mt-1 max-w-xs leading-relaxed">
          {hasFiltersActive
            ? "We couldn't find any tasks matching your current search or filter criteria."
            : "Your dashboard is clear! Add your first task to start organizing your workflow."}
        </p>

        <div className="mt-5 flex items-center gap-3">
          {hasFiltersActive ? (
            <button
              onClick={onClearFilters}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Filters
            </button>
          ) : null}

          <button
            onClick={onOpenAddTask}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            Add Task
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onStatusChange={onStatusChange}
          onToggleComplete={onToggleComplete}
          onDeleteRequest={onDeleteRequest}
        />
      ))}
    </div>
  );
}

export default TaskList;
