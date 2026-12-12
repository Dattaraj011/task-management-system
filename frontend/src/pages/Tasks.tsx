import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
} from '../services/taskService'
import type { Task, TaskStatus } from '../services/taskService'
import { getApiErrorMessage } from '../services/apiError'

function Tasks() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const [actionError, setActionError] = useState('')
  const [titleError, setTitleError] = useState('')
  const [descriptionError, setDescriptionError] = useState('')

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<TaskStatus>('TODO')
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null)

  const queryClient = useQueryClient()

  const {
    data: tasks = [],
    isLoading: loading,
    isError,
    error,
  } = useQuery<Task[], Error>({
    queryKey: ['tasks'],
    queryFn: getTasks,
  })

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === 'ALL' || task.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleCreateTask = async () => {
    if (!title.trim()) {
      setTitleError('Task title is required')
      return
    }

    setTitleError('')

    if (!description.trim()) {
      setDescriptionError('Task description is required')
      return
    }

    setDescriptionError('')

    if (title.trim().length > 100) {
      setTitleError('Title cannot exceed 100 characters')
      return
    }

    if (description.trim().length > 500) {
      setDescriptionError('Description cannot exceed 500 characters')
      return
    }

    try {
      setActionError('')
      setSuccessMessage('')
      setIsSubmitting(true)

      await createTask({
        title: title.trim(),
        description: description.trim(),
        status,
      })

      await queryClient.invalidateQueries({ queryKey: ['tasks'] })

      setSuccessMessage('Task created successfully!')
      setTitle('')
      setDescription('')
      setStatus('TODO')
    } catch (error) {
      console.error('Error creating task:', error)

      setActionError(
        getApiErrorMessage(error, 'Failed to create task. Please try again.'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteTask = async (id: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this task?',
    )

    if (!confirmed) return

    try {
      setActionError('')
      setSuccessMessage('')
      setIsSubmitting(true)

      await deleteTask(id)

      await queryClient.invalidateQueries({ queryKey: ['tasks'] })

      setSuccessMessage('Task deleted successfully!')
    } catch (error) {
      console.error('Error deleting task:', error)

      setActionError(
        getApiErrorMessage(error, 'Failed to delete task. Please try again.'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditClick = (task: Task) => {
    setActionError('')
    setSuccessMessage('')
    setTitleError('')
    setDescriptionError('')

    setEditingTaskId(task.id)
    setTitle(task.title)
    setDescription(task.description)
    setStatus(task.status)
  }

  const handleCancelEdit = () => {
    setEditingTaskId(null)
    setTitle('')
    setDescription('')
    setStatus('TODO')

    setTitleError('')
    setDescriptionError('')
    setActionError('')
  }

  const handleUpdateTask = async () => {
    if (!title.trim()) {
      setTitleError('Task title is required')
      return
    }

    setTitleError('')

    if (title.trim().length > 100) {
      setTitleError('Title cannot exceed 100 characters')
      return
    }

    if (!description.trim()) {
      setDescriptionError('Task description is required')
      return
    }

    setDescriptionError('')

    if (description.trim().length > 500) {
      setDescriptionError('Description cannot exceed 500 characters')
      return
    }

    if (editingTaskId === null) return

    try {
      setActionError('')
      setSuccessMessage('')
      setIsSubmitting(true)

      await updateTask(editingTaskId, {
        title: title.trim(),
        description: description.trim(),
        status,
      })

      await queryClient.invalidateQueries({ queryKey: ['tasks'] })

      setSuccessMessage('Task updated successfully!')
      handleCancelEdit()
    } catch (error) {
      console.error('Error updating task:', error)

      setActionError(
        getApiErrorMessage(error, 'Failed to update task. Please try again.'),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const getStatusStyle = (taskStatus: TaskStatus) => {
    switch (taskStatus) {
      case 'TODO':
        return 'bg-yellow-100 text-yellow-700'
      case 'IN_PROGRESS':
        return 'bg-blue-100 text-blue-700'
      case 'COMPLETED':
        return 'bg-green-100 text-green-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6 md:p-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">My Tasks</h1>
        <p className="mt-2 text-gray-500">
          Create, organize and track your daily tasks.
        </p>
      </div>

      {/* Search and Filter */}
      <div className="mb-6 flex flex-col gap-4 md:flex-row">
        <input
          type="text"
          placeholder="Search tasks by title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-lg border border-gray-300 bg-white p-3 outline-none focus:border-blue-500 md:w-2/3"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full rounded-lg border border-gray-300 bg-white p-3 outline-none focus:border-blue-500 md:w-1/3"
        >
          <option value="ALL">All Tasks</option>
          <option value="TODO">Pending</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </div>

      {/* Create and Edit Form */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-gray-800">
          {editingTaskId === null ? 'Create New Task' : 'Edit Task'}
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-gray-700">
              Task Title
              <input
                type="text"
                placeholder="Enter task title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value.slice(0, 100))
                  setTitleError('')
                }}
                maxLength={100}
                className="mt-2 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
              />
            </label>

            <p className="mt-1 text-right text-sm text-gray-500">
              {title.length}/100 characters
            </p>

            {titleError && (
              <p className="mt-1 text-sm text-red-600">{titleError}</p>
            )}
          </div>

          <label className="text-sm font-medium text-gray-700">
            Status
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="mt-2 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
            >
              <option value="TODO">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </label>
        </div>

        <label className="mt-5 block text-sm font-medium text-gray-700">
          Description
          <textarea
            placeholder="Enter task description"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value.slice(0, 500))
              setDescriptionError('')
            }}
            maxLength={500}
            rows={3}
            className="mt-2 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
          />
          <p className="mt-1 text-right text-sm text-gray-500">
            {description.length}/500 characters
          </p>
        </label>

        {descriptionError && (
          <p className="mt-1 text-sm text-red-600">{descriptionError}</p>
        )}

        <div className="mt-5 flex gap-3">
          <button
            disabled={isSubmitting}
            onClick={
              editingTaskId === null ? handleCreateTask : handleUpdateTask
            }
            className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting
              ? 'Please wait...'
              : editingTaskId === null
                ? 'Create Task'
                : 'Update Task'}
          </button>

          {editingTaskId !== null && (
            <button
              disabled={isSubmitting}
              onClick={handleCancelEdit}
              className="rounded-lg bg-gray-200 px-5 py-3 font-medium text-gray-700 hover:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {/* API Error Message */}
      {actionError && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {actionError}
        </div>
      )}

      {/* Success Message */}
      {successMessage && (
        <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
          {successMessage}
        </div>
      )}

      {/* Task List */}
      <div className="mt-8">
        <h2 className="mb-5 text-xl font-semibold text-gray-800">
          Your Tasks ({filteredTasks.length})
        </h2>

        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center gap-3 rounded-lg bg-white p-8 shadow-sm">
              <div className="h-6 w-6 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
              <p className="text-gray-600">Loading your tasks...</p>
            </div>
          ) : isError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-5">
              <div className="flex items-center gap-3">
                <span className="text-xl">⚠️</span>

                <div>
                  <h3 className="font-semibold text-red-800">
                    Unable to load tasks
                  </h3>

                  <p className="mt-1 text-sm text-red-700">
                    {getApiErrorMessage(
                      error,
                      'Unable to load tasks. Please try again.',
                    )}
                  </p>
                </div>
              </div>

              <button
                onClick={() =>
                  queryClient.invalidateQueries({ queryKey: ['tasks'] })
                }
                className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          ) : tasks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
              <h3 className="text-lg font-semibold text-gray-800">
                No tasks yet!
              </h3>

              <p className="mt-2 text-gray-500">
                Start organizing your work by creating your first task.
              </p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <p className="rounded-lg bg-white p-6 text-gray-600 shadow-sm">
              No matching tasks found. Try another search or filter.
            </p>
          ) : (
            filteredTasks.map((task) => (
              <div
                key={task.id}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      {task.title}
                    </h3>

                    <p className="mt-2 text-gray-600">{task.description}</p>

                    <span
                      className={`mt-4 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(task.status)}`}
                    >
                      {task.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      disabled={isSubmitting}
                      onClick={() => handleEditClick(task)}
                      className="rounded-lg bg-yellow-500 px-4 py-2 text-sm font-medium text-white hover:bg-yellow-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Edit
                    </button>

                    <button
                      disabled={isSubmitting}
                      onClick={() => handleDeleteTask(task.id)}
                      className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default Tasks
