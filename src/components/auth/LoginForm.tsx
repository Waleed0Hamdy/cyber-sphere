import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { login } from '../../api/auth.api'
import useAuthStore from '../../store/auth.store'

type EmailPasswordForm = {
  email: string
  password: string
}

export default function LoginForm() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)
  const [form, setForm] = useState<EmailPasswordForm>({ email: '', password: '' })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleChange = (field: keyof EmailPasswordForm) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const data = await login(form)
      setAuth(data)
      navigate('/dashboard')
    } catch (err: any) {
      let message = 'Login failed. Please try again.'
      
      // Parse axios/backend error response
      if (err?.response?.data) {
        const data = err.response.data
        
        // Check for common error field names
        if (data.message) {
          message = data.message
        } else if (data.detail) {
          message = data.detail
        } else if (data.error) {
          message = data.error
        } else if (data.title) {
          message = data.title
        } else if (data.errors && typeof data.errors === 'object') {
          // Handle validation errors object (e.g., { Email: ['...'], Password: ['...'] })
          const errorMessages = Object.values(data.errors)
            .flat()
            .filter((msg): msg is string => typeof msg === 'string')
          if (errorMessages.length > 0) {
            message = errorMessages.join(' ')
          }
        }
      } else if (err?.message) {
        message = err.message
      }
      
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-800/80 bg-slate-950/90 p-8 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
      <div className="mb-8 space-y-2">
        <h2 className="text-3xl font-semibold text-white">Login to CyberSphere</h2>
        <p className="text-sm text-slate-400">Access your dashboard, tools, and AI workflows.</p>
      </div>
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">Email Address</label>
          <input
            type="email"
            value={form.email}
            onChange={handleChange('email')}
            className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20"
            placeholder="Enter your email"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-300">Password</label>
          <input
            type="password"
            value={form.password}
            onChange={handleChange('password')}
            className="w-full rounded-2xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20"
            placeholder="Enter your password"
          />
        </div>
        <div className="flex items-center justify-between text-sm text-slate-400">
          <Link to="/forgot-password" className="hover:text-cyan-300">
            Forgot Password?
          </Link>
        </div>
        {error ? <p className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="inline-flex w-full items-center justify-center rounded-2xl bg-cyan-400 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        New to CyberSphere?{' '}
        <Link to="/register" className="font-medium text-cyan-300 hover:text-cyan-200">
          Create an account
        </Link>
      </p>
    </div>
  )
}
