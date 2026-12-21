import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { getProfile } from '../api/auth'
import { ApiError } from '../api/client'
import { AuthContext, TOKEN_KEY } from './auth-context'
import type { UserProfile } from '../types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(Boolean(token))
  const [profileError, setProfileError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    if (!token) return
    getProfile()
      .then((profile) => {
        if (active) {
          setUser(profile)
          setProfileError(null)
        }
      })
      .catch((error: unknown) => {
        if (!active) return
        const message = error instanceof Error ? error.message : 'Unable to load your profile.'
        setProfileError(message)
        if (error instanceof ApiError && error.status === 401) {
          localStorage.removeItem(TOKEN_KEY)
          setToken(null)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [token])

  const signIn = useCallback((newToken: string) => {
    localStorage.setItem(TOKEN_KEY, newToken)
    setUser(null)
    setLoading(true)
    setProfileError(null)
    setToken(newToken)
  }, [])

  const signOut = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
    setLoading(false)
    setProfileError(null)
  }, [])

  const updateUser = useCallback((updates: Partial<UserProfile>) => {
    setUser((current) => current ? { ...current, ...updates } : current)
  }, [])

  const value = useMemo(
    () => ({ token, user, loading, profileError, signIn, signOut, updateUser }),
    [token, user, loading, profileError, signIn, signOut, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
