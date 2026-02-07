'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import { clearStoredToken, readStoredToken, writeStoredToken } from '@/lib/xano/storage'
import { xanoRequest } from '@/lib/xano/request'

type AuthUser = Record<string, unknown> & {
  id?: number
  name?: string
  email?: string
}

type AuthContextValue = {
  user: AuthUser | null
  token: string | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (name: string, email: string, password: string) => Promise<void>
  refreshMe: () => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const extractToken = (payload: Record<string, unknown>) => {
  const candidates = ['authToken', 'token', 'auth_token', 'access_token'] as const
  for (const key of candidates) {
    const value = payload[key]
    if (typeof value === 'string' && value.length > 0) {
      return value
    }
  }
  return null
}

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshMe = useCallback(async () => {
    if (!token) return
    const data = await xanoRequest<AuthUser>('auth', 'auth/me', {
      method: 'GET',
      token,
    })
    setUser(data)
  }, [token])

  const login = useCallback(async (email: string, password: string) => {
    const data = await xanoRequest<Record<string, unknown>>('auth', 'auth/login', {
      method: 'POST',
      body: { email, password },
    })

    const nextToken = extractToken(data)
    if (!nextToken) {
      throw new Error('Missing auth token in response')
    }

    writeStoredToken(nextToken)
    setToken(nextToken)
    const userId = typeof data.user_id === 'number' ? data.user_id : undefined
    const nextUser =
      (data.user as AuthUser | undefined) ??
      (userId ? ({ id: userId } as AuthUser) : null)
    setUser(nextUser)
  }, [])

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const data = await xanoRequest<Record<string, unknown>>('auth', 'auth/signup', {
      method: 'POST',
      body: { name, email, password },
    })

    const nextToken = extractToken(data)
    if (!nextToken) {
      throw new Error('Missing auth token in response')
    }

    writeStoredToken(nextToken)
    setToken(nextToken)
    const userId = typeof data.user_id === 'number' ? data.user_id : undefined
    const nextUser =
      (data.user as AuthUser | undefined) ??
      (userId ? ({ id: userId } as AuthUser) : null)
    setUser(nextUser)

    if (userId) {
      xanoRequest('auth', 'message/send_welcome_email', {
        method: 'POST',
        body: { user_id: userId },
      }).catch(() => undefined)
    }
  }, [])

  const logout = useCallback(() => {
    clearStoredToken()
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    const storedToken = readStoredToken()
    if (storedToken) {
      setToken(storedToken)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!token) return
    refreshMe().catch(() => undefined)
  }, [token, refreshMe])

  const value = useMemo(
    () => ({ user, token, loading, login, signup, refreshMe, logout }),
    [user, token, loading, login, signup, refreshMe, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
