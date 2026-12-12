
import api from './api'

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED'

export type Task = {
  id: number
  title: string
  description: string
  status: TaskStatus
}

export type TaskRequest = {
  title: string
  description: string
  status: TaskStatus
}

export const getTasks = async (): Promise<Task[]> => {
  const response = await api.get<Task[]>('/tasks')
  return response.data
}

export const createTask = async (
  task: TaskRequest,
): Promise<Task> => {
  const response = await api.post<Task>('/tasks', task)
  return response.data
}

export const updateTask = async (
  id: number,
  task: TaskRequest,
): Promise<Task> => {
  const response = await api.put<Task>(`/tasks/${id}`, task)
  return response.data
}

export const deleteTask = async (id: number): Promise<void> => {
  await api.delete(`/tasks/${id}`)
}
