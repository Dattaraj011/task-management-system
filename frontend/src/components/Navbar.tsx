import { Link, NavLink, useNavigate } from 'react-router'
import { useAuth } from '../context/useAuth'
function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    isActive
      ? 'font-semibold text-blue-400'
      : 'text-gray-300 transition hover:text-white'

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <nav className="flex flex-wrap items-center justify-between gap-4 bg-gray-900 px-8 py-5 text-white shadow-lg">
      <Link to="/" className="text-2xl font-bold tracking-wide">
        Task Manager
      </Link>

      <div className="flex flex-wrap items-center gap-6">
        {isAuthenticated ? (
          <>
            <NavLink to="/" end className={linkClass}>
              Dashboard
            </NavLink>

            <NavLink to="/tasks" className={linkClass}>
              Tasks
            </NavLink>

            <span className="text-sm text-gray-300">Hi, {user?.name}</span>

            <button
              onClick={handleLogout}
              className="rounded-lg bg-red-600 px-4 py-2 font-medium hover:bg-red-700"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={linkClass}>
              Login
            </NavLink>

            <NavLink to="/register" className={linkClass}>
              Register
            </NavLink>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar
