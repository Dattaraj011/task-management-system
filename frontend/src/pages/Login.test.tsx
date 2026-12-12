import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import Login from './Login'
import { useAuth } from '../context/useAuth'

vi.mock('../context/useAuth', () => ({
  useAuth: vi.fn(),
}))

vi.mock('../services/apiError', () => ({
  getApiErrorMessage: vi.fn(() => 'Invalid email or password'),
}))

const mockLogin = vi.fn()

function LocationDisplay() {
  const location = useLocation()
  return <p>Current path: {location.pathname}</p>
}

function renderLogin(initialEntry: string | object = '/login') {
  return render(
    <MemoryRouter initialEntries={[initialEntry as never]}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<LocationDisplay />} />
        <Route path="/tasks" element={<LocationDisplay />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('Login Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    vi.mocked(useAuth).mockReturnValue({
      user: null,
      isAuthenticated: false,
      login: mockLogin,
      register: vi.fn(),
      logout: vi.fn(),
    })
  })

  it('renders the login form correctly', () => {
    renderLogin()

    expect(
      screen.getByRole('heading', { name: 'Welcome Back' }),
    ).toBeInTheDocument()

    expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument()
    expect(
      screen.getByPlaceholderText('Enter your password'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument()
  })

  it('requires email and password fields', () => {
    renderLogin()

    expect(screen.getByPlaceholderText('Enter your email')).toBeRequired()
    expect(screen.getByPlaceholderText('Enter your password')).toBeRequired()
  })

  it('logs in successfully and navigates to dashboard', async () => {
    const user = userEvent.setup()
    mockLogin.mockResolvedValueOnce(undefined)

    renderLogin()

    await user.type(
      screen.getByPlaceholderText('Enter your email'),
      'test@example.com',
    )
    await user.type(
      screen.getByPlaceholderText('Enter your password'),
      'password123',
    )
    await user.click(screen.getByRole('button', { name: 'Login' }))

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: 'test@example.com',
        password: 'password123',
      })
    })

    expect(await screen.findByText('Current path: /')).toBeInTheDocument()
  })

  it('displays an error when login fails', async () => {
    const user = userEvent.setup()
    mockLogin.mockRejectedValueOnce(new Error('Login failed'))

    renderLogin()

    await user.type(
      screen.getByPlaceholderText('Enter your email'),
      'test@example.com',
    )
    await user.type(
      screen.getByPlaceholderText('Enter your password'),
      'wrongpassword',
    )
    await user.click(screen.getByRole('button', { name: 'Login' }))

    expect(
      await screen.findByText('Invalid email or password'),
    ).toBeInTheDocument()
  })

  it('shows loading state while login is processing', async () => {
    const user = userEvent.setup()

    let resolveLogin!: () => void

    mockLogin.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          resolveLogin = resolve
        }),
    )

    renderLogin()

    await user.type(
      screen.getByPlaceholderText('Enter your email'),
      'test@example.com',
    )
    await user.type(
      screen.getByPlaceholderText('Enter your password'),
      'password123',
    )
    await user.click(screen.getByRole('button', { name: 'Login' }))

    const loadingButton = screen.getByRole('button', {
      name: 'Logging in...',
    })

    expect(loadingButton).toBeDisabled()

    resolveLogin()

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Login' })).toBeEnabled()
    })
  })

  it('redirects to the originally requested page after login', async () => {
    const user = userEvent.setup()
    mockLogin.mockResolvedValueOnce(undefined)

    renderLogin({
      pathname: '/login',
      state: { from: { pathname: '/tasks' } },
    })

    await user.type(
      screen.getByPlaceholderText('Enter your email'),
      'test@example.com',
    )
    await user.type(
      screen.getByPlaceholderText('Enter your password'),
      'password123',
    )
    await user.click(screen.getByRole('button', { name: 'Login' }))

    expect(await screen.findByText('Current path: /tasks')).toBeInTheDocument()
  })
})
