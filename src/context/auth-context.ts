import { createContext, useContext } from 'react'
import type { UserProfile } from '../types'

export interface AuthContextValue {
  token: string | null
  user: UserProfile | null
  loading: boolean
  profileError: string | null
  signIn: (token: string) => void
  signOut: () => void
  updateUser: (updates: Partial<UserProfile>) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
export const TOKEN_KEY = 'formforge_token'

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
