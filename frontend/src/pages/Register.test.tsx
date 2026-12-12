import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router'
import Register from './Register'
import { useAuth } from '../context/useAuth'

const { mockRegister, mockGetApiErrorMessage } = vi.hoisted(() => ({
  mockRegister: vi.fn(),
  mockGetApiErrorMessage: vi.fn(),
}))

vi.mock('../context/useAuth', () => ({
  useAuth: vi.fn(),
}))

vi.mock('../services/apiError', () => ({
  getApiErrorMessage: mockGetApiErrorMessage,
}))

function renderRegister() {
  return render(
    <MemoryRouter initialEntries={['/register']}>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<h1>Dashboard Page</h1>} />
        <Route path="/login" element={<h1>Login Page</h1>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('Register Component', () => {
  beforeEach(() => {
    mockRegister.mockReset()
    mockGetApiErrorMessage.mockReset()
    mockGetApiErrorMessage.mockReturnValue('Registration failed')

    vi.mocked(useAuth).mockReturnValue({
      user: null,
      isAuthenticated: false,
      login: vi.fn(),
      register: mockRegister,
      logout: vi.fn(),
    })
  })

  it('renders the registration form correctly', () => {
    renderRegister()

    expect(screen.getByText('Create Account')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter your name')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument()
    expect(
      screen.getByPlaceholderText('Minimum 8 characters'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Register' })).toBeInTheDocument()
  })

  it('requires all three fields', () => {
    renderRegister()

    expect(screen.getByPlaceholderText('Enter your name')).toBeRequired()
    expect(screen.getByPlaceholderText('Enter your email')).toBeRequired()
    expect(screen.getByPlaceholderText('Minimum 8 characters')).toBeRequired()
  })

  it('uses email input type for the email field', () => {
    renderRegister()

    expect(screen.getByPlaceholderText('Enter your email')).toHaveAttribute(
      'type',
      'email',
    )
  })

  it('enforces password length between 8 and 72 characters', () => {
    renderRegister()

    const passwordInput = screen.getByPlaceholderText('Minimum 8 characters')

    expect(passwordInput).toHaveAttribute('minLength', '8')
    expect(passwordInput).toHaveAttribute('maxLength', '72')
  })

  it('registers successfully and navigates to dashboard', async () => {
    const user = userEvent.setup()
    mockRegister.mockResolvedValue({})

    renderRegister()

    await user.type(screen.getByPlaceholderText('Enter your name'), 'John')
    await user.type(
      screen.getByPlaceholderText('Enter your email'),
      'john@example.com',
    )
    await user.type(
      screen.getByPlaceholderText('Minimum 8 characters'),
      'password123',
    )

    await user.click(screen.getByRole('button', { name: 'Register' }))

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        name: 'John',
        email: 'john@example.com',
        password: 'password123',
      })
    })

    expect(await screen.findByText('Dashboard Page')).toBeInTheDocument()
  })

  it('displays an error when registration fails', async () => {
    const user = userEvent.setup()

    mockRegister.mockRejectedValue(new Error('Registration failed'))

    renderRegister()

    await user.type(screen.getByPlaceholderText('Enter your name'), 'John')
    await user.type(
      screen.getByPlaceholderText('Enter your email'),
      'john@example.com',
    )
    await user.type(
      screen.getByPlaceholderText('Minimum 8 characters'),
      'password123',
    )

    await user.click(screen.getByRole('button', { name: 'Register' }))

    expect(await screen.findByText('Registration failed')).toBeInTheDocument()
  })

  it('shows loading state while registration is processing', async () => {
    const user = userEvent.setup()

    let finishRegistration!: () => void

    mockRegister.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          finishRegistration = resolve
        }),
    )

    renderRegister()

    await user.type(screen.getByPlaceholderText('Enter your name'), 'John')
    await user.type(
      screen.getByPlaceholderText('Enter your email'),
      'john@example.com',
    )
    await user.type(
      screen.getByPlaceholderText('Minimum 8 characters'),
      'password123',
    )

    await user.click(screen.getByRole('button', { name: 'Register' }))

    const button = screen.getByRole('button', {
      name: 'Creating account...',
    })

    expect(button).toBeDisabled()

    finishRegistration()

    await waitFor(() => {
      expect(button).not.toBeDisabled()
    })
  })

  it('provides a link to the login page', async () => {
    const user = userEvent.setup()

    renderRegister()

    await user.click(screen.getByRole('link', { name: 'Login' }))

    expect(screen.getByText('Login Page')).toBeInTheDocument()
  })
})
