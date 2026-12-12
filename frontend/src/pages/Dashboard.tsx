import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { getTasks } from '../services/taskService'
import type { Task } from '../services/taskService'
import { getApiErrorMessage } from '../services/apiError'

function Dashboard() {
  const queryClient = useQueryClient()

  const {
    data: tasks = [],
    isLoading,
    isError,
    error,
  } = useQuery<Task[], Error>({
    queryKey: ['tasks'],
    queryFn: getTasks,
  })

  const totalTasks = tasks.length

  const pendingTasks = tasks.filter((task) => task.status === 'TODO').length

  const inProgressTasks = tasks.filter(
    (task) => task.status === 'IN_PROGRESS',
  ).length

  const completedTasks = tasks.filter(
    (task) => task.status === 'COMPLETED',
  ).length

  const statistics = [
    {
      title: 'Total Tasks',
      count: totalTasks,
      color: 'border-blue-500',
    },
    {
      title: 'Pending Tasks',
      count: pendingTasks,
      color: 'border-yellow-500',
    },
    {
      title: 'In Progress',
      count: inProgressTasks,
      color: 'border-indigo-500',
    },
    {
      title: 'Completed',
      count: completedTasks,
      color: 'border-green-500',
    },
  ]

  return (
    <div className="min-h-screen bg-gray-100 p-6 md:p-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>

          <p className="mt-2 text-gray-500">
            Overview of your task management system.
          </p>
        </div>

        <Link
          to="/tasks"
          className="rounded-lg bg-blue-600 px-5 py-3 text-center font-medium text-white hover:bg-blue-700"
        >
          Manage Tasks
        </Link>
      </div>

      {isLoading ? (
        <div className="mt-8 rounded-lg bg-white p-6 shadow-sm">
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      ) : isError ? (
        <div className="mt-8 rounded-lg border border-red-200 bg-red-50 p-6">
          <h3 className="font-semibold text-red-800">
            Unable to load dashboard
          </h3>

          <p className="mt-2 text-sm text-red-700">
            {getApiErrorMessage(
              error,
              'Unable to load dashboard statistics. Please try again.',
            )}
          </p>

          <button
            onClick={() =>
              queryClient.invalidateQueries({
                queryKey: ['tasks'],
              })
            }
            className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          {/* Task Statistics */}
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {statistics.map((item) => (
              <div
                key={item.title}
                className={`rounded-xl border-l-4 ${item.color} bg-white p-6 shadow-sm`}
              >
                <p className="text-sm font-medium text-gray-500">
                  {item.title}
                </p>

                <h2 className="mt-3 text-3xl font-bold text-gray-800">
                  {item.count}
                </h2>
              </div>
            ))}
          </div>

          {/* Recent Tasks */}
          <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-gray-800">
              Recent Tasks
            </h2>

            {tasks.length === 0 ? (
              <p className="mt-4 text-gray-500">
                No tasks available. Create your first task!
              </p>
            ) : (
              <div className="mt-4 divide-y divide-gray-100">
                {tasks.slice(0, 5).map((task) => (
                  <div
                    key={task.id}
                    className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <h3 className="font-medium text-gray-800">
                        {task.title}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {task.description}
                      </p>
                    </div>

                    <span className="w-fit rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                      {task.status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default Dashboard
