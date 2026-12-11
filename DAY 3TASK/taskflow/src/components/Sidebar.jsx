import {
  LayoutDashboard,
  ListTodo,
  CheckCircle2,
  Clock,
  PlayCircle,
  Settings,
  X,
  Flame,
  CheckSquare,
} from "lucide-react";

function Sidebar({
  currentView,
  onSelectView,
  taskCounts = { total: 0, completed: 0, pending: 0, inProgress: 0 },
  isMobileOpen = false,
  onCloseMobile,
}) {
  const navItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      count: null,
    },
    {
      id: "tasks",
      label: "My Tasks",
      icon: ListTodo,
      count: taskCounts.total,
    },
    {
      id: "in_progress",
      label: "In Progress",
      icon: PlayCircle,
      count: taskCounts.inProgress,
      color: "text-blue-500",
    },
    {
      id: "pending",
      label: "Pending Tasks",
      icon: Clock,
      count: taskCounts.pending,
      color: "text-amber-500",
    },
    {
      id: "completed",
      label: "Completed Tasks",
      icon: CheckCircle2,
      count: taskCounts.completed,
      color: "text-emerald-500",
    },
    {
      id: "settings",
      label: "Settings",
      icon: Settings,
      count: null,
    },
  ];

  // Calculate completion percentage
  const completionRate =
    taskCounts.total > 0
      ? Math.round((taskCounts.completed / taskCounts.total) * 100)
      : 0;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Mobile Header (only visible on mobile drawer) */}
      <div className="flex md:hidden items-center justify-between p-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
            <CheckSquare className="w-4 h-4" />
          </div>
          <span className="font-bold text-slate-800">TaskFlow</span>
        </div>
        <button
          onClick={onCloseMobile}
          className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation List */}
      <div className="p-4 flex-1 overflow-y-auto">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-2">
          Navigation
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  if (onCloseMobile) onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group cursor-pointer ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 font-semibold shadow-xs"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive
                        ? "text-indigo-600"
                        : item.color || "text-slate-400 group-hover:text-slate-600"
                    }`}
                  />
                  <span>{item.label}</span>
                </div>

                {item.count !== null && (
                  <span
                    className={`px-2 py-0.5 text-xs rounded-full font-semibold transition-colors ${
                      isActive
                        ? "bg-indigo-200/80 text-indigo-800"
                        : "bg-slate-100 text-slate-600 group-hover:bg-slate-200"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer: Productivity Progress Card */}
      <div className="p-4 border-t border-slate-100">
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-50/70 to-slate-50 border border-indigo-100/60">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span className="flex items-center gap-1.5 text-indigo-700">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
              Daily Progress
            </span>
            <span className="font-bold text-indigo-900">{completionRate}%</span>
          </div>

          <div className="mt-2 w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${completionRate}%` }}
            />
          </div>

          <p className="text-[11px] text-slate-500 mt-2">
            {taskCounts.completed} of {taskCounts.total} tasks completed
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:block w-64 shrink-0 min-h-[calc(100vh-4rem)]">
        <div className="sticky top-16 h-[calc(100vh-4rem)]">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer Backdrop and Slide-in Sidebar */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
            onClick={onCloseMobile}
          />
          <div className="relative w-72 max-w-[80vw] h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
