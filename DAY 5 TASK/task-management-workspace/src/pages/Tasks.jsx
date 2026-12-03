import { useEffect, useState } from 'react'

const TODOS_API_URL = 'https://jsonplaceholder.typicode.com/todos'

async function fetchTodosFromApi(signal) {
  const response = await fetch(TODOS_API_URL, { signal })
  if (!response.ok) {
    throw new Error(`Failed to fetch tasks (HTTP ${response.status})`)
  }
  return response.json()
}

function Tasks() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const controller = new AbortController()

    async function loadInitialTasks() {
      try {
        const data = await fetchTodosFromApi(controller.signal)
        setTasks(data)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load tasks.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadInitialTasks()

    return () => controller.abort()
  }, [])

  const handleRetry = async () => {
    setLoading(true)
    setError('')

    try {
      const data = await fetchTodosFromApi()
      setTasks(data)
    } catch (err) {
      setError(err.message || 'Unable to load tasks.')
    } finally {
      setLoading(false)
    }
  }

  const completedCount = tasks.filter((task) => task.completed).length
  const pendingCount = tasks.length - completedCount

  const visibleTasks = tasks.filter((task) => {
    if (filter === 'completed') return task.completed
    if (filter === 'pending') return !task.completed
    return true
  })

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Tasks
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Live todo items fetched from JSONPlaceholder.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-xs">
          {[
            { key: 'all', label: `All (${tasks.length})` },
            { key: 'completed', label: `Completed (${completedCount})` },
            { key: 'pending', label: `Pending (${pendingCount})` },
          ].map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setFilter(option.key)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                filter === option.key
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <p className="text-sm font-medium text-slate-600">
            Loading tasks from API...
          </p>
        </div>
      )}

      {!loading && error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-rose-800">
          <p className="text-sm font-semibold">Error loading tasks</p>
          <p className="mt-1 text-sm">{error}</p>
          <button
            type="button"
            onClick={handleRetry}
            className="mt-4 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th
                    scope="col"
                    className="w-20 px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    ID
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Task Title
                  </th>
                  <th
                    scope="col"
                    className="w-36 px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white text-sm">
                {visibleTasks.map((task) => (
                  <tr
                    key={task.id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className="whitespace-nowrap px-6 py-3.5 font-medium text-slate-700">
                      #{task.id}
                    </td>
                    <td className="px-6 py-3.5 text-slate-800 capitalize">
                      {task.title}
                    </td>
                    <td className="whitespace-nowrap px-6 py-3.5">
                      {task.completed ? (
                        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                          Completed
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/20">
                          Pending
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}

export default Tasks
