export type AuthResponse = {
  userId: string
  userName: string
  email: string
  role: string
  accessToken: string
  refreshToken: string
  accessTokenExpiresAt: string
}

export type CurrentUser = {
  userId: string
  userName: string
  email: string
  role: string
}

export type LoginRequest = {
  email: string
  password: string
}

export type RegisterRequest = {
  userName: string
  email: string
  password: string
}

export type ForgotPasswordRequest = {
  email: string
}

export type ResetPasswordRequest = {
  email: string
  newPassword: string
  token: string
}
