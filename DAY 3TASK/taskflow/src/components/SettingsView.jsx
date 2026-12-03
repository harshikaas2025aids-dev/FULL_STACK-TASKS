import { RotateCcw, Trash2, ShieldCheck, Database, Sliders } from "lucide-react";

function SettingsView({
  totalTasks,
  onResetDemoData,
  onClearAllTasks,
}) {
  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Sliders className="w-5 h-5 text-indigo-600" />
          Dashboard Settings & Preferences
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Manage your personal dashboard preferences and local storage data.
        </p>

        <div className="mt-6 border-t border-slate-100 pt-6 space-y-6">
          {/* User Profile Summary */}
          <div className="flex items-center justify-between pb-6 border-b border-slate-100">
            <div>
              <h4 className="text-sm font-semibold text-slate-800">User Profile</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Logged in as <span className="font-medium text-slate-700">Harshikaa S.</span> (harshikaa@taskflow.dev)
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-3.5 h-3.5" />
              Active Member
            </span>
          </div>

          {/* LocalStorage Data Status */}
          <div className="flex items-center justify-between pb-6 border-b border-slate-100">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                <Database className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-800">
                  Data Persistence (Local Storage)
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Currently managing{" "}
                  <span className="font-semibold text-indigo-600">{totalTasks}</span> tasks
                  saved in your browser's persistent storage.
                </p>
              </div>
            </div>
          </div>

          {/* Action: Reset to Sample Tasks */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-slate-100">
            <div>
              <h4 className="text-sm font-semibold text-slate-800">
                Load Sample Tasks
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Restore the default curated task set for testing and demonstration.
              </p>
            </div>
            <button
              onClick={onResetDemoData}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Demo Tasks
            </button>
          </div>

          {/* Action: Clear All Tasks */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-semibold text-rose-600">
                Clear All Tasks
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Permanently delete all tasks stored in localStorage.
              </p>
            </div>
            <button
              onClick={() => {
                if (
                  window.confirm(
                    "Are you sure you want to clear all tasks from local storage?"
                  )
                ) {
                  onClearAllTasks();
                }
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Clear Everything
            </button>
          </div>
        </div>
      </div>

      {/* About Box */}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-2xl border border-indigo-100 p-6">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
            TF
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">TaskFlow v1.0</h3>
            <p className="text-xs text-slate-600">Personal Task Management Dashboard</p>
          </div>
        </div>
        <p className="text-xs text-slate-600 mt-3 leading-relaxed">
          Built with React 19, Tailwind CSS, Lucide Icons, and HTML5 LocalStorage.
          Designed to help you plan, track, and accomplish your daily goals with clarity.
        </p>
      </div>
    </div>
  );
}

export default SettingsView;
