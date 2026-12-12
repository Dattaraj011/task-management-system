import { NavLink } from 'react-router'
import { LayoutDashboard, ListTodo } from 'lucide-react'

function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-gray-900 p-6 text-white">
      <h1 className="mb-10 text-2xl font-bold">Task Manager</h1>

      <nav className="space-y-3">
        <NavLink
          to="/"
          className={({ isActive }) =>
            `block rounded-lg px-4 py-3 ${
              isActive
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-700'
            }`
          }
        >
          <span className="flex items-center gap-3">
            <LayoutDashboard size={20} />
            Dashboard
          </span>
        </NavLink>

        <NavLink
          to="/tasks"
          className={({ isActive }) =>
            `block rounded-lg px-4 py-3 ${
              isActive
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-700'
            }`
          }
        >
          <span className="flex items-center gap-3">
            <ListTodo size={20} />
            Tasks
          </span>
        </NavLink>
      </nav>
    </aside>
  )
}

export default Sidebar
