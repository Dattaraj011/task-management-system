import { Bell, UserCircle } from 'lucide-react'

function Header() {
  return (
    <header className="flex items-center justify-between border-b bg-white px-8 py-4">
      <div>
        <h1 className="text-xl font-bold text-gray-800">
          Task Management System
        </h1>

        <p className="text-sm text-gray-500">Manage your tasks efficiently</p>
      </div>

      <div className="flex items-center gap-5">
        <Bell size={22} className="text-gray-600" />

        <div className="flex items-center gap-2">
          <UserCircle size={28} className="text-gray-600" />

          <span className="font-medium text-gray-700">Admin</span>
        </div>
      </div>
    </header>
  )
}

export default Header
