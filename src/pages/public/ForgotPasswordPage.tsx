import React from 'react'
import ForgotPasswordForm from '../../components/auth/ForgotPasswordForm'

export default function ForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6 py-12">
        <ForgotPasswordForm />
      </div>
    </div>
  )
}
