import axios from 'axios'
import useAuthStore from '../store/auth.store'

const AUTH_STORAGE_KEY = 'cybersphere_auth'

const BASE_URL_FALLBACK = 'http://localhost:7272/api'

const api = axios.create({
    baseURL: (import.meta as any).env?.VITE_API_URL || BASE_URL_FALLBACK,
    withCredentials: true,
})

// lightweight client used only for token refresh to avoid interceptor loops
const refreshClient = axios.create({
  baseURL: (import.meta as any).env?.VITE_API_URL || BASE_URL_FALLBACK,
  withCredentials: true,
})

// Attach Authorization header from stored auth on each request
api.interceptors.request.use((config) => {
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(AUTH_STORAGE_KEY) : null
    if (raw) {
      const auth = JSON.parse(raw)
      if (auth?.accessToken) {
        config.headers = config.headers || {}
        config.headers.Authorization = `Bearer ${auth.accessToken}`
      }
    }
  } catch (e) {
    // ignore
  }
  return config
})

let isRefreshing = false
let failedQueue: Array<{
  resolve: (value?: any) => void
  reject: (err?: any) => void
  originalRequest: any
}> = []

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((p) => {
    if (error) {
      p.reject(error)
    } else {
      p.resolve(token)
    }
  })
  failedQueue = []
}

// Response interceptor with silent refresh on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalRequest = error?.config
    const status = error?.response?.status

    if (status === 401 && originalRequest && !originalRequest._retry) {
      try {
        const raw = typeof window !== 'undefined' ? window.localStorage.getItem(AUTH_STORAGE_KEY) : null
        const refreshToken = raw ? JSON.parse(raw)?.refreshToken : null

        // Don't attempt refresh on auth endpoints themselves
        const isAuthEndpoint = originalRequest.url?.includes('/auth/login') || 
                               originalRequest.url?.includes('/auth/register') ||
                               originalRequest.url?.includes('/auth/forgot-password') ||
                               originalRequest.url?.includes('/auth/reset-password')

        if (!refreshToken || isAuthEndpoint) {
          // no refresh token or auth endpoint - reject error (let component handle it)
          // only redirect if we had a valid session (token exists) but it expired
          if (refreshToken && !isAuthEndpoint) {
            // valid session but token expired - redirect to login
            if (typeof window !== 'undefined') {
              window.localStorage.removeItem(AUTH_STORAGE_KEY)
              window.location.href = '/login'
            }
          }
          return Promise.reject(error)
        }

        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject, originalRequest })
          })
            .then((token) => {
              originalRequest.headers = originalRequest.headers || {}
              originalRequest.headers.Authorization = `Bearer ${token}`
              return api(originalRequest)
            })
            .catch((err) => Promise.reject(err))
        }

        originalRequest._retry = true
        isRefreshing = true

        return new Promise(async (resolve, reject) => {
          try {
            const res = await refreshClient.post('/auth/refresh-token', { refreshToken })
            const data = res.data
            // persist new auth
            try {
              if (typeof window !== 'undefined') {
                window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(data))
              }
            } catch (e) {
              // ignore
            }

            // update zustand store if available
            try {
              const setAuth = useAuthStore.getState().setAuth
              if (setAuth) setAuth(data)
            } catch (e) {
              // ignore
            }

            api.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`
            processQueue(null, data.accessToken)

            originalRequest.headers = originalRequest.headers || {}
            originalRequest.headers.Authorization = `Bearer ${data.accessToken}`
            resolve(api(originalRequest))
          } catch (err) {
            processQueue(err, null)
            try {
              if (typeof window !== 'undefined') {
                window.localStorage.removeItem(AUTH_STORAGE_KEY)
              }
            } catch (e) {
              // ignore
            }
            // ensure store cleared
            try {
              const logout = useAuthStore.getState().logout
              if (logout) logout()
            } catch (e) {
              // ignore
            }
            if (typeof window !== 'undefined') {
              window.location.href = '/login'
            }
            reject(err)
          } finally {
            isRefreshing = false
          }
        })
      } catch (e) {
        return Promise.reject(error)
      }
    }

    return Promise.reject(error)
  }
)

export default api
