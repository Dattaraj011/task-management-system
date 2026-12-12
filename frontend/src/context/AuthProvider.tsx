import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  loginUser,
  registerUser,
  type AuthUser,
  type LoginRequest,
  type RegisterRequest,
} from '../services/authService'
import { AuthContext } from './AuthContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()

  const [user, setUser] = useState<AuthUser | null>(() => {
    const savedUser = localStorage.getItem('authUser')

    if (!savedUser) return null

    try {
      return JSON.parse(savedUser) as AuthUser
    } catch {
      localStorage.removeItem('authUser')
      localStorage.removeItem('authToken')
      return null
    }
  })

  const saveSession = (token: string, authenticatedUser: AuthUser) => {
    localStorage.setItem('authToken', token)
    localStorage.setItem('authUser', JSON.stringify(authenticatedUser))
    setUser(authenticatedUser)
    queryClient.clear()
  }

  const login = async (data: LoginRequest) => {
    const response = await loginUser(data)

    saveSession(response.token, {
      id: response.id,
      name: response.name,
      email: response.email,
    })
  }

  const register = async (data: RegisterRequest) => {
    const response = await registerUser(data)

    saveSession(response.token, {
      id: response.id,
      name: response.name,
      email: response.email,
    })
  }

  const logout = useCallback(() => {
    localStorage.removeItem('authToken')
    localStorage.removeItem('authUser')
    setUser(null)
    queryClient.clear()
  }, [queryClient])

  useEffect(() => {
    window.addEventListener('auth:logout', logout)

    return () => {
      window.removeEventListener('auth:logout', logout)
    }
  }, [logout])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
