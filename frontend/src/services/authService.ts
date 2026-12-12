import api from './api'

export type AuthUser = {
  id: number
  name: string
  email: string
}

export type AuthResponse = {
  token: string
  id: number
  name: string
  email: string
}

export type RegisterRequest = {
  name: string
  email: string
  password: string
}

export type LoginRequest = {
  email: string
  password: string
}

export const registerUser = async (
  data: RegisterRequest,
): Promise<AuthResponse> => {
  return (await api.post<AuthResponse>('/auth/register', data)).data
}

export const loginUser = async (
  data: LoginRequest,
): Promise<AuthResponse> => {
  return (await api.post<AuthResponse>('/auth/login', data)).data
}