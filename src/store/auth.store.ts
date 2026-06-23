import create from 'zustand'
import { AuthResponse } from '../types/auth.types'

const AUTH_STORAGE_KEY = 'cybersphere_auth'

const loadStoredAuth = (): AuthResponse | null => {
  if (typeof window === 'undefined') return null
  try {
    const stored = window.localStorage.getItem(AUTH_STORAGE_KEY)
    return stored ? (JSON.parse(stored) as AuthResponse) : null
  } catch {
    return null
  }
}

type AuthState = {
  userId: string | null
  userName: string | null
  email: string | null
  role: string | null
  accessToken: string | null
  refreshToken: string | null
  accessTokenExpiresAt: string | null
  isAuthenticated: boolean
  setAuth: (auth: AuthResponse) => void
  setUser: (user: { userId: string; userName: string; email: string; role: string }) => void
  logout: () => void
  clearAuth: () => void
}

const initialAuth = loadStoredAuth()

const useAuthStore = create<AuthState>((set) => ({
  userId: initialAuth?.userId ?? null,
  userName: initialAuth?.userName ?? null,
  email: initialAuth?.email ?? null,
  role: initialAuth?.role ?? null,
  accessToken: initialAuth?.accessToken ?? null,
  refreshToken: initialAuth?.refreshToken ?? null,
  accessTokenExpiresAt: initialAuth?.accessTokenExpiresAt ?? null,
  isAuthenticated: Boolean(initialAuth),
  setAuth: (auth) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth))
    }
    set({
      userId: auth.userId,
      userName: auth.userName,
      email: auth.email,
      role: auth.role,
      accessToken: auth.accessToken,
      refreshToken: auth.refreshToken,
      accessTokenExpiresAt: auth.accessTokenExpiresAt,
      isAuthenticated: true,
    })
  },
  setUser: (user) => {
    // merge with any existing stored auth
    try {
      if (typeof window !== 'undefined') {
        const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
        const existing = raw ? JSON.parse(raw) : {}
        const merged = { ...existing, ...user }
        window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(merged))
      }
    } catch (e) {
      // ignore
    }
    set({
      userId: user.userId,
      userName: user.userName,
      email: user.email,
      role: user.role,
      isAuthenticated: true,
    })
  },
  logout: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(AUTH_STORAGE_KEY)
    }
    set({
      userId: null,
      userName: null,
      email: null,
      role: null,
      accessToken: null,
      refreshToken: null,
      accessTokenExpiresAt: null,
      isAuthenticated: false,
    })
  },
  clearAuth: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(AUTH_STORAGE_KEY)
    }
    set({
      userId: null,
      userName: null,
      email: null,
      role: null,
      accessToken: null,
      refreshToken: null,
      accessTokenExpiresAt: null,
      isAuthenticated: false,
    })
  },
}))

export default useAuthStore
