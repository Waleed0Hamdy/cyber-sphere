import api from './axios'
import {
  AuthResponse,
  ForgotPasswordRequest,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
} from '../types/auth.types'

export async function register(data: RegisterRequest) {
  const res = await api.post<AuthResponse>('/auth/register', data)
  return res.data
}

export async function login(data: LoginRequest) {
  const res = await api.post<AuthResponse>('/auth/login', data)
  return res.data
}

export async function refreshToken(refreshToken: string) {
  const res = await api.post<AuthResponse>('/auth/refresh-token', { refreshToken })
  return res.data
}

export async function forgotPassword(data: ForgotPasswordRequest) {
  const res = await api.post<{ message: string }>('/auth/forgot-password', data)
  return res.data
}

export async function resetPassword(data: ResetPasswordRequest) {
  const res = await api.post<{ message: string }>('/auth/reset-password', data)
  return res.data
}

export async function getCurrentUser() {
  const res = await api.get<{
    userId: string
    userName: string
    email: string
    role: string
  }>('/auth/me')
  return res.data
}
