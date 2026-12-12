import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useLocation } from 'react-router'
import ProtectedRoute from './ProtectedRoute'
import { useAuth } from '../context/useAuth'

vi.mock('../context/useAuth', () => ({
  useAuth: vi.fn(),
}))

function LoginPage() {
  const location = useLocation()
  const from = location.state?.from

  return (
    <div>
      <h1>Login Page</h1>
      <p data-testid="redirect-path">{from?.pathname || 'No original path'}</p>
    </div>
  )
}

function renderProtectedRoute(initialPath = '/tasks') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/tasks" element={<h1>Tasks Page</h1>} />
          <Route path="/dashboard" element={<h1>Dashboard Page</h1>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute Component', () => {
  beforeEach(() => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      isAuthenticated: false,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    })
  })

  it('redirects unauthenticated users to login', () => {
    renderProtectedRoute('/tasks')

    expect(screen.getByText('Login Page')).toBeInTheDocument()
    expect(screen.queryByText('Tasks Page')).not.toBeInTheDocument()
  })

  it('preserves the originally requested page', () => {
    renderProtectedRoute('/dashboard')

    expect(screen.getByText('Login Page')).toBeInTheDocument()
    expect(screen.getByTestId('redirect-path')).toHaveTextContent('/dashboard')
  })

  it('allows authenticated users to access protected pages', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
      },
      isAuthenticated: true,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    })

    renderProtectedRoute('/tasks')

    expect(screen.getByText('Tasks Page')).toBeInTheDocument()
    expect(screen.queryByText('Login Page')).not.toBeInTheDocument()
  })

  it('allows authenticated users to access the dashboard', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: {
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
      },
      isAuthenticated: true,
      login: vi.fn(),
      register: vi.fn(),
      logout: vi.fn(),
    })

    renderProtectedRoute('/dashboard')

    expect(screen.getByText('Dashboard Page')).toBeInTheDocument()
  })
})
