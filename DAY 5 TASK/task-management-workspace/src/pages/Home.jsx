import { Link } from 'react-router-dom'

function Home() {
  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          Dashboard Overview
        </span>
        <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
          Welcome to your Task Management Workspace
        </h2>
        <p className="mt-3 max-w-2xl text-base text-slate-600 leading-relaxed">
          Organize, track, and monitor your tasks in one place. Use the sidebar
          navigation to switch between this dashboard and the live Tasks view
          powered by the JSONPlaceholder API.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/tasks"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            View All Tasks
            <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Routing</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            React Router DOM
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Nested routes rendered via Outlet inside Layout.jsx
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Data Source</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            JSONPlaceholder API
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Fetched asynchronously using useEffect &amp; async/await
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Styling</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            Tailwind CSS
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Clean sidebar navigation with active route highlighting
          </p>
        </div>
      </div>
    </section>
  )
}

export default Home

