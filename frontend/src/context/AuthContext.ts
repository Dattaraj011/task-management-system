import { createContext } from 'react'
import type {
  AuthUser,
  LoginRequest,
  RegisterRequest,
} from '../services/authService'

export type AuthContextType = {
  user: AuthUser | null
  isAuthenticated: boolean
  login: (data: LoginRequest) => Promise<void>
  register: (data: RegisterRequest) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
)