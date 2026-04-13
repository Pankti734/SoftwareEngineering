import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { clearToken, getToken, setToken } from './token'
import { api } from './api'

type AuthContextValue = {
  token: string | null
  isAuthenticated: boolean
  login: (token: string) => void
  logout: () => void
  refreshMe: () => Promise<void>
  me: any | null
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setTokenState] = useState<string | null>(() => getToken())
  const [me, setMe] = useState<any | null>(null)

  const login = (t: string) => {
    setToken(t)
    setTokenState(t)
  }

  const logout = () => {
    clearToken()
    setTokenState(null)
    setMe(null)
  }

  const refreshMe = async () => {
    if (!getToken()) return
    const res = await api.get('/users/me')
    setMe(res.data)
  }

  useEffect(() => {
    const onExpired = () => logout()
    window.addEventListener('auth:expired', onExpired as any)
    return () => window.removeEventListener('auth:expired', onExpired as any)
  }, [])

  useEffect(() => {
    if (token) refreshMe().catch(() => null)
  }, [token])

  const value = useMemo(
    () => ({ token, isAuthenticated: !!token, login, logout, refreshMe, me }),
    [token, me],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

