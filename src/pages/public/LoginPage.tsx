import React from 'react'
import LoginForm from '../../components/auth/LoginForm'

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6 py-12">
        <LoginForm />
      </div>
    </div>
  )
}
