import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Tasks from './Tasks'

const {
  mockGetTasks,
  mockCreateTask,
  mockUpdateTask,
  mockDeleteTask,
  mockGetApiErrorMessage,
} = vi.hoisted(() => ({
  mockGetTasks: vi.fn(),
  mockCreateTask: vi.fn(),
  mockUpdateTask: vi.fn(),
  mockDeleteTask: vi.fn(),
  mockGetApiErrorMessage: vi.fn(),
}))

vi.mock('../services/taskService', () => ({
  getTasks: mockGetTasks,
  createTask: mockCreateTask,
  updateTask: mockUpdateTask,
  deleteTask: mockDeleteTask,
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
]

function renderTasks() {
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
      <Tasks />
    </QueryClientProvider>,
  )
}

describe('Tasks Component', () => {
  beforeEach(() => {
    mockGetTasks.mockReset()
    mockCreateTask.mockReset()
    mockUpdateTask.mockReset()
    mockDeleteTask.mockReset()
    mockGetApiErrorMessage.mockReset()

    mockGetApiErrorMessage.mockImplementation((_error, fallback) => fallback)

    mockGetTasks.mockResolvedValue(sampleTasks)
    mockCreateTask.mockResolvedValue({})
    mockUpdateTask.mockResolvedValue({})
    mockDeleteTask.mockResolvedValue({})
  })

  it('renders the tasks page correctly', async () => {
    renderTasks()

    expect(screen.getByText('My Tasks')).toBeInTheDocument()
    expect(screen.getByText('Create New Task')).toBeInTheDocument()
    expect(
      screen.getByPlaceholderText('Search tasks by title...'),
    ).toBeInTheDocument()

    expect(await screen.findByText('Learn Java')).toBeInTheDocument()
  })

  it('shows loading state while tasks are being fetched', () => {
    mockGetTasks.mockReturnValue(new Promise(() => {}))

    renderTasks()

    expect(screen.getByText('Loading your tasks...')).toBeInTheDocument()
  })

  it('displays an error when tasks cannot be loaded', async () => {
    mockGetTasks.mockRejectedValue(new Error('Network error'))

    renderTasks()

    expect(await screen.findByText('Unable to load tasks')).toBeInTheDocument()

    expect(
      screen.getByText('Unable to load tasks. Please try again.'),
    ).toBeInTheDocument()
  })

  it('shows an empty message when there are no tasks', async () => {
    mockGetTasks.mockResolvedValue([])

    renderTasks()

    expect(await screen.findByText('No tasks yet!')).toBeInTheDocument()
  })

  it('displays all tasks returned by the API', async () => {
    renderTasks()

    expect(await screen.findByText('Learn Java')).toBeInTheDocument()
    expect(screen.getByText('Build React App')).toBeInTheDocument()
    expect(screen.getByText('Complete Project')).toBeInTheDocument()
    expect(screen.getByText('Your Tasks (3)')).toBeInTheDocument()
  })

  it('filters tasks by title using search', async () => {
    const user = userEvent.setup()

    renderTasks()

    await screen.findByText('Learn Java')

    await user.type(
      screen.getByPlaceholderText('Search tasks by title...'),
      'Java',
    )

    expect(screen.getByText('Learn Java')).toBeInTheDocument()
    expect(screen.queryByText('Build React App')).not.toBeInTheDocument()
    expect(screen.getByText('Your Tasks (1)')).toBeInTheDocument()
  })

  it('filters tasks by status', async () => {
    const user = userEvent.setup()

    renderTasks()

    await screen.findByText('Learn Java')

    await user.selectOptions(screen.getByDisplayValue('All Tasks'), 'COMPLETED')

    expect(screen.getByText('Complete Project')).toBeInTheDocument()
    expect(screen.queryByText('Learn Java')).not.toBeInTheDocument()
    expect(screen.queryByText('Build React App')).not.toBeInTheDocument()
    expect(screen.getByText('Your Tasks (1)')).toBeInTheDocument()
  })

  it('shows a message when search has no matching tasks', async () => {
    const user = userEvent.setup()

    renderTasks()

    await screen.findByText('Learn Java')

    await user.type(
      screen.getByPlaceholderText('Search tasks by title...'),
      'Unknown Task',
    )

    expect(
      screen.getByText(
        'No matching tasks found. Try another search or filter.',
      ),
    ).toBeInTheDocument()
  })

  it('validates that the task title is required', async () => {
    const user = userEvent.setup()

    renderTasks()

    await screen.findByText('Learn Java')

    await user.click(screen.getByRole('button', { name: 'Create Task' }))

    expect(screen.getByText('Task title is required')).toBeInTheDocument()
    expect(mockCreateTask).not.toHaveBeenCalled()
  })

  it('validates that the task description is required', async () => {
    const user = userEvent.setup()

    renderTasks()

    await screen.findByText('Learn Java')

    await user.type(screen.getByPlaceholderText('Enter task title'), 'New Task')

    await user.click(screen.getByRole('button', { name: 'Create Task' }))

    expect(screen.getByText('Task description is required')).toBeInTheDocument()

    expect(mockCreateTask).not.toHaveBeenCalled()
  })

  it('creates a task successfully', async () => {
    const user = userEvent.setup()

    renderTasks()

    await screen.findByText('Learn Java')

    await user.type(screen.getByPlaceholderText('Enter task title'), 'New Task')

    await user.type(
      screen.getByPlaceholderText('Enter task description'),
      'Test task description',
    )

    await user.selectOptions(screen.getByDisplayValue('Pending'), 'COMPLETED')

    await user.click(screen.getByRole('button', { name: 'Create Task' }))

    await waitFor(() => {
      expect(mockCreateTask).toHaveBeenCalledWith({
        title: 'New Task',
        description: 'Test task description',
        status: 'COMPLETED',
      })
    })

    expect(
      await screen.findByText('Task created successfully!'),
    ).toBeInTheDocument()
  })

  it('loads task details into the form when Edit is clicked', async () => {
    const user = userEvent.setup()

    renderTasks()

    await screen.findByText('Learn Java')

    await user.click(screen.getAllByRole('button', { name: 'Edit' })[0])

    expect(screen.getByText('Edit Task')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter task title')).toHaveValue(
      'Learn Java',
    )
    expect(screen.getByPlaceholderText('Enter task description')).toHaveValue(
      'Study Java fundamentals',
    )
  })

  it('updates a task successfully', async () => {
    const user = userEvent.setup()

    renderTasks()

    await screen.findByText('Learn Java')

    await user.click(screen.getAllByRole('button', { name: 'Edit' })[0])

    const titleInput = screen.getByPlaceholderText('Enter task title')

    await user.clear(titleInput)
    await user.type(titleInput, 'Learn Advanced Java')

    await user.click(screen.getByRole('button', { name: 'Update Task' }))

    await waitFor(() => {
      expect(mockUpdateTask).toHaveBeenCalledWith(1, {
        title: 'Learn Advanced Java',
        description: 'Study Java fundamentals',
        status: 'TODO',
      })
    })

    expect(
      await screen.findByText('Task updated successfully!'),
    ).toBeInTheDocument()
  })

  it('cancels editing and resets the form', async () => {
    const user = userEvent.setup()

    renderTasks()

    await screen.findByText('Learn Java')

    await user.click(screen.getAllByRole('button', { name: 'Edit' })[0])

    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.getByText('Create New Task')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter task title')).toHaveValue('')
    expect(screen.getByPlaceholderText('Enter task description')).toHaveValue(
      '',
    )
  })

  it('deletes a task after confirmation', async () => {
    const user = userEvent.setup()

    vi.spyOn(window, 'confirm').mockReturnValue(true)

    renderTasks()

    await screen.findByText('Learn Java')

    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0])

    expect(window.confirm).toHaveBeenCalledWith(
      'Are you sure you want to delete this task?',
    )

    await waitFor(() => {
      expect(mockDeleteTask).toHaveBeenCalledWith(1)
    })

    expect(
      await screen.findByText('Task deleted successfully!'),
    ).toBeInTheDocument()
  })

  it('does not delete a task when confirmation is cancelled', async () => {
    const user = userEvent.setup()

    vi.spyOn(window, 'confirm').mockReturnValue(false)

    renderTasks()

    await screen.findByText('Learn Java')

    await user.click(screen.getAllByRole('button', { name: 'Delete' })[0])

    expect(mockDeleteTask).not.toHaveBeenCalled()
  })
})
