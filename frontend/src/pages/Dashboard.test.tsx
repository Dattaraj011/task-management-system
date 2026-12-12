import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Routes, Route } from 'react-router'
import userEvent from '@testing-library/user-event'
import Dashboard from './Dashboard'

const { mockGetTasks, mockGetApiErrorMessage } = vi.hoisted(() => ({
  mockGetTasks: vi.fn(),
  mockGetApiErrorMessage: vi.fn(),
}))

vi.mock('../services/taskService', () => ({
  getTasks: mockGetTasks,
}))

vi.mock('../services/apiError', () => ({
  getApiErrorMessage: mockGetApiErrorMessage,
}))

const sampleTasks = [
  {
    id: 1,
    title: 'Learn Java',
    description: 'Study Java fundamentals',
    status: 'TODO',
  },
  {
    id: 2,
    title: 'Build React App',
    description: 'Create a React project',
    status: 'IN_PROGRESS',
  },
  {
    id: 3,
    title: 'Complete Project',
    description: 'Finish the task manager',
    status: 'COMPLETED',
  },
  {
    id: 4,
    title: 'Practice SQL',
    description: 'Learn database queries',
    status: 'TODO',
  },
  {
    id: 5,
    title: 'Learn Spring Boot',
    description: 'Build REST APIs',
    status: 'IN_PROGRESS',
  },
  {
    id: 6,
    title: 'Prepare Resume',
    description: 'Update developer resume',
    status: 'COMPLETED',
  },
]

function renderDashboard() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tasks" element={<h1>Manage Tasks Page</h1>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('Dashboard Component', () => {
  beforeEach(() => {
    mockGetTasks.mockReset()
    mockGetApiErrorMessage.mockReset()

    mockGetApiErrorMessage.mockImplementation((_error, fallback) => fallback)

    mockGetTasks.mockResolvedValue(sampleTasks)
  })

  it('renders the dashboard heading and description', async () => {
    renderDashboard()

    expect(screen.getByText('Dashboard')).toBeInTheDocument()

    expect(
      screen.getByText('Overview of your task management system.'),
    ).toBeInTheDocument()

    expect(await screen.findByText('Total Tasks')).toBeInTheDocument()
  })

  it('displays the correct total task count', async () => {
    renderDashboard()

    await screen.findByText('Total Tasks')

    expect(screen.getByText('6')).toBeInTheDocument()
  })

  it('displays the correct pending task count', async () => {
    renderDashboard()

    await screen.findByText('Pending Tasks')

    expect(screen.getByText('Pending Tasks').parentElement).toHaveTextContent(
      '2',
    )
  })

  it('displays the correct in-progress task count', async () => {
    renderDashboard()

    await screen.findByText('In Progress')

    expect(screen.getByText('In Progress').parentElement).toHaveTextContent('2')
  })

  it('displays the correct completed task count', async () => {
    renderDashboard()

    await screen.findByText('Completed')

    expect(screen.getByText('Completed').parentElement).toHaveTextContent('2')
  })

  it('displays recent tasks', async () => {
    renderDashboard()

    expect(await screen.findByText('Recent Tasks')).toBeInTheDocument()
    expect(screen.getByText('Learn Java')).toBeInTheDocument()
    expect(screen.getByText('Build React App')).toBeInTheDocument()
    expect(screen.getByText('Complete Project')).toBeInTheDocument()
  })

  it('displays a maximum of five recent tasks', async () => {
    mockGetTasks.mockResolvedValue(sampleTasks)

    renderDashboard()

    expect(await screen.findByText('Learn Java')).toBeInTheDocument()
    expect(screen.getByText('Build React App')).toBeInTheDocument()
    expect(screen.getByText('Complete Project')).toBeInTheDocument()
    expect(screen.getByText('Practice SQL')).toBeInTheDocument()
    expect(screen.getByText('Learn Spring Boot')).toBeInTheDocument()

    // The sixth task should not be displayed.
    expect(screen.queryByText('Prepare Resume')).not.toBeInTheDocument()
  })
  it('displays the loading state while fetching tasks', () => {
    mockGetTasks.mockReturnValue(new Promise(() => {}))

    renderDashboard()

    expect(screen.getByText('Loading dashboard...')).toBeInTheDocument()
  })

  it('displays an error when tasks cannot be loaded', async () => {
    mockGetTasks.mockRejectedValue(new Error('Network error'))

    renderDashboard()

    expect(
      await screen.findByText('Unable to load dashboard'),
    ).toBeInTheDocument()

    expect(
      screen.getByText(
        'Unable to load dashboard statistics. Please try again.',
      ),
    ).toBeInTheDocument()
  })

  it('shows an empty state when there are no tasks', async () => {
    mockGetTasks.mockResolvedValue([])

    renderDashboard()

    expect(
      await screen.findByText('No tasks available. Create your first task!'),
    ).toBeInTheDocument()

    // All four dashboard statistics should display 0.
    expect(screen.getAllByText('0')).toHaveLength(4)
  })

  it('navigates to the Manage Tasks page', async () => {
    const user = userEvent.setup()

    renderDashboard()

    await screen.findByText('Total Tasks')

    await user.click(screen.getByRole('link', { name: 'Manage Tasks' }))

    expect(screen.getByText('Manage Tasks Page')).toBeInTheDocument()
  })

  it('retries loading tasks when Try Again is clicked', async () => {
    const user = userEvent.setup()

    mockGetTasks
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(sampleTasks)

    renderDashboard()

    expect(
      await screen.findByText('Unable to load dashboard'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try Again' }))

    await waitFor(() => {
      expect(mockGetTasks).toHaveBeenCalledTimes(2)
    })

    expect(await screen.findByText('Total Tasks')).toBeInTheDocument()
    expect(screen.getByText('Learn Java')).toBeInTheDocument()
  })
})
