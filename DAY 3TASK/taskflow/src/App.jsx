import { useState, useEffect, useMemo } from "react";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import SummaryCard from "./components/SummaryCard";
import TaskList from "./components/TaskList";
import AddTaskModal from "./components/AddTaskModal";
import DeleteConfirmModal from "./components/DeleteConfirmModal";
import SettingsView from "./components/SettingsView";
import Toast from "./components/Toast";
import {
  ListTodo,
  CheckCircle2,
  Clock,
  PlayCircle,
  Plus,
  Calendar,
  Sparkles,
  Filter,
  RotateCcw,
} from "lucide-react";

// LocalStorage key
const STORAGE_KEY = "taskflow_tasks_v1";

// Initial sample tasks
const INITIAL_TASKS = [
  {
    id: "task-1",
    title: "Master React Components & Props",
    description: "Deep dive into functional components, props passing, and hooks.",
    priority: "High",
    status: "Completed",
    dueDate: "2026-11-25",
    createdAt: "2026-11-20",
  },
  {
    id: "task-2",
    title: "Build TaskFlow Dashboard",
    description: "Implement interactive task management dashboard with Tailwind CSS.",
    priority: "High",
    status: "In Progress",
    dueDate: "2026-11-27",
    createdAt: "2026-11-22",
  },
  {
    id: "task-3",
    title: "Practice Java Coding Problems",
    description: "Solve algorithmic problems on arrays, hash maps, and recursion.",
    priority: "Medium",
    status: "Pending",
    dueDate: "2026-11-29",
    createdAt: "2026-11-23",
  },
  {
    id: "task-4",
    title: "Design Responsive Mobile Layout",
    description: "Ensure cards and navigation adapt smoothly across smartphones and tablets.",
    priority: "Medium",
    status: "In Progress",
    dueDate: "2026-11-28",
    createdAt: "2026-11-24",
  },
  {
    id: "task-5",
    title: "Review Tailwind CSS Styling",
    description: "Explore color utilities, transitions, flexbox and grid layouts.",
    priority: "Low",
    status: "Completed",
    dueDate: "2026-11-24",
    createdAt: "2026-11-21",
  },
  {
    id: "task-6",
    title: "Configure LocalStorage Persistence",
    description: "Ensure tasks persist across browser refreshes and tab reloads.",
    priority: "High",
    status: "Pending",
    dueDate: "2026-11-30",
    createdAt: "2026-11-25",
  },
];

function App() {
  // Load tasks from localStorage or fall back to INITIAL_TASKS
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (err) {
      console.error("Error reading tasks from localStorage:", err);
    }
    return INITIAL_TASKS;
  });

  // Navigation & View state
  const [currentView, setCurrentView] = useState("dashboard"); // "dashboard", "tasks", "in_progress", "pending", "completed", "settings"
  const [statusFilter, setStatusFilter] = useState("All"); // "All", "Pending", "In Progress", "Completed"
  const [priorityFilter, setPriorityFilter] = useState("All"); // "All", "High", "Medium", "Low"
  const [searchQuery, setSearchQuery] = useState("");

  // Modals & Drawer state
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Toast feedback state
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  // Sync tasks to localStorage whenever tasks state updates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      console.error("Error saving tasks to localStorage:", err);
    }
  }, [tasks]);

  // Synchronize sidebar view selection with filters
  const handleSelectView = (viewId) => {
    setCurrentView(viewId);
    if (viewId === "tasks" || viewId === "dashboard") {
      setStatusFilter("All");
    } else if (viewId === "in_progress") {
      setStatusFilter("In Progress");
    } else if (viewId === "pending") {
      setStatusFilter("Pending");
    } else if (viewId === "completed") {
      setStatusFilter("Completed");
    }
  };

  // Statistics Calculation
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    const pending = tasks.filter((t) => t.status === "Pending").length;
    const inProgress = tasks.filter((t) => t.status === "In Progress").length;
    return { total, completed, pending, inProgress };
  }, [tasks]);

  // Task Actions
  const handleAddTask = (newTaskData) => {
    const newTask = {
      id: `task-${Date.now()}`,
      ...newTaskData,
      createdAt: new Date().toISOString().split("T")[0],
    };
    setTasks((prev) => [newTask, ...prev]);
    showToast(`Task "${newTask.title}" added successfully!`, "success");
  };

  const handleStatusChange = (taskId, newStatus) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, status: newStatus } : task
      )
    );
    showToast(`Status updated to "${newStatus}"!`, "info");
  };

  const handleToggleComplete = (taskId) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id === taskId) {
          const nextStatus =
            task.status === "Completed" ? "Pending" : "Completed";
          showToast(
            nextStatus === "Completed"
              ? "Task marked as completed! 🎉"
              : "Task marked as pending.",
            "success"
          );
          return { ...task, status: nextStatus };
        }
        return task;
      })
    );
  };

  const handleDeleteTask = (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    setTaskToDelete(null);
    showToast("Task deleted successfully.", "error");
  };

  const handleResetDemoData = () => {
    setTasks(INITIAL_TASKS);
    showToast("Sample demo tasks restored!", "info");
  };

  const handleClearAllTasks = () => {
    setTasks([]);
    showToast("All tasks cleared from storage.", "info");
  };

  const handleClearFilters = () => {
    setStatusFilter("All");
    setPriorityFilter("All");
    setSearchQuery("");
  };

  // Filter tasks based on search, statusFilter, priorityFilter, and currentView
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Search matching (title or description)
      const matchesSearch =
        searchQuery.trim() === "" ||
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase());

      // Status matching
      let matchesStatus = true;
      if (currentView === "completed") {
        matchesStatus = task.status === "Completed";
      } else if (currentView === "pending") {
        matchesStatus = task.status === "Pending";
      } else if (currentView === "in_progress") {
        matchesStatus = task.status === "In Progress";
      } else if (statusFilter !== "All") {
        matchesStatus = task.status === statusFilter;
      }

      // Priority matching
      const matchesPriority =
        priorityFilter === "All" || task.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tasks, searchQuery, statusFilter, priorityFilter, currentView]);

  // Formatted today's date
  const todayFormatted = useMemo(() => {
    const options = {
      weekday: "long",
      year: "numeric",
      month: "short",
      day: "numeric",
    };
    return new Date().toLocaleDateString("en-US", options);
  }, []);

  const hasFiltersActive =
    searchQuery.trim() !== "" ||
    statusFilter !== "All" ||
    priorityFilter !== "All";

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 font-sans antialiased flex flex-col">
      {/* Navbar */}
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAddTask={() => setIsAddTaskModalOpen(true)}
        onToggleMobileSidebar={() =>
          setIsMobileSidebarOpen(!isMobileSidebarOpen)
        }
        tasks={tasks}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Sidebar */}
        <Sidebar
          currentView={currentView}
          onSelectView={handleSelectView}
          taskCounts={stats}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-8 min-w-0">
          {currentView === "settings" ? (
            <div>
              <div className="mb-6">
                <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Settings
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  Manage your TaskFlow dashboard preferences and data storage.
                </p>
              </div>
              <SettingsView
                totalTasks={stats.total}
                onResetDemoData={handleResetDemoData}
                onClearAllTasks={handleClearAllTasks}
              />
            </div>
          ) : (
            <div>
              {/* Welcome & Date Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100 mb-2">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Personal Workspace</span>
                  </div>
                  <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                    Welcome back, Harshikaa! 👋
                  </h1>
                  <p className="text-sm text-slate-500 mt-1">
                    Manage your daily tasks easily and track your progress in real-time.
                  </p>
                </div>

                <div className="flex items-center gap-3 self-start md:self-auto">
                  <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-600 shadow-2xs">
                    <Calendar className="w-4 h-4 text-indigo-500" />
                    <span>{todayFormatted}</span>
                  </div>

                  <button
                    onClick={() => setIsAddTaskModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>Add Task</span>
                  </button>
                </div>
              </div>

              {/* Summary Cards Overview (clickable to filter) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <SummaryCard
                  title="Total Tasks"
                  count={stats.total}
                  icon={ListTodo}
                  color="indigo"
                  subtitle="All created tasks"
                  isActive={currentView === "dashboard" && statusFilter === "All"}
                  onClick={() => {
                    setCurrentView("dashboard");
                    setStatusFilter("All");
                  }}
                />

                <SummaryCard
                  title="Completed Tasks"
                  count={stats.completed}
                  icon={CheckCircle2}
                  color="emerald"
                  subtitle="Finished tasks"
                  isActive={
                    currentView === "completed" ||
                    (currentView === "dashboard" && statusFilter === "Completed")
                  }
                  onClick={() => {
                    setCurrentView("dashboard");
                    setStatusFilter("Completed");
                  }}
                />

                <SummaryCard
                  title="In Progress"
                  count={stats.inProgress}
                  icon={PlayCircle}
                  color="blue"
                  subtitle="Currently active"
                  isActive={
                    currentView === "in_progress" ||
                    (currentView === "dashboard" &&
                      statusFilter === "In Progress")
                  }
                  onClick={() => {
                    setCurrentView("dashboard");
                    setStatusFilter("In Progress");
                  }}
                />

                <SummaryCard
                  title="Pending Tasks"
                  count={stats.pending}
                  icon={Clock}
                  color="amber"
                  subtitle="Awaiting action"
                  isActive={
                    currentView === "pending" ||
                    (currentView === "dashboard" && statusFilter === "Pending")
                  }
                  onClick={() => {
                    setCurrentView("dashboard");
                    setStatusFilter("Pending");
                  }}
                />
              </div>

              {/* Task Section Header & Filter Controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-slate-800">
                    {currentView === "completed"
                      ? "Completed Tasks"
                      : currentView === "pending"
                      ? "Pending Tasks"
                      : currentView === "in_progress"
                      ? "In Progress Tasks"
                      : "All Tasks"}
                  </h2>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {filteredTasks.length}
                  </span>
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="inline-flex p-1 bg-slate-100 rounded-xl text-xs font-semibold text-slate-600">
                    {["All", "Pending", "In Progress", "Completed"].map(
                      (status) => {
                        const isCurrentActive = statusFilter === status;
                        return (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setStatusFilter(status)}
                            className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                              isCurrentActive
                                ? "bg-white text-slate-900 shadow-2xs font-bold"
                                : "text-slate-500 hover:text-slate-900"
                            }`}
                          >
                            {status}
                          </button>
                        );
                      }
                    )}
                  </div>

                  {/* Priority Filter dropdown */}
                  <div className="flex items-center gap-1.5">
                    <Filter className="w-3.5 h-3.5 text-slate-400" />
                    <select
                      value={priorityFilter}
                      onChange={(e) => setPriorityFilter(e.target.value)}
                      className="text-xs bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
                    >
                      <option value="All">All Priorities</option>
                      <option value="High">High Priority</option>
                      <option value="Medium">Medium Priority</option>
                      <option value="Low">Low Priority</option>
                    </select>
                  </div>

                  {/* Reset filters shortcut if active */}
                  {hasFiltersActive && (
                    <button
                      onClick={handleClearFilters}
                      title="Reset filters"
                      className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Tasks Grid or Empty State */}
              <TaskList
                tasks={filteredTasks}
                onStatusChange={handleStatusChange}
                onToggleComplete={handleToggleComplete}
                onDeleteRequest={(task) => setTaskToDelete(task)}
                onOpenAddTask={() => setIsAddTaskModalOpen(true)}
                onClearFilters={handleClearFilters}
                hasFiltersActive={hasFiltersActive}
              />
            </div>
          )}
        </main>
      </div>

      {/* Add Task Modal */}
      <AddTaskModal
        isOpen={isAddTaskModalOpen}
        onClose={() => setIsAddTaskModalOpen(false)}
        onAddTask={handleAddTask}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={!!taskToDelete}
        task={taskToDelete}
        onClose={() => setTaskToDelete(null)}
        onConfirm={handleDeleteTask}
      />

      {/* Toast Feedback Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default App;
