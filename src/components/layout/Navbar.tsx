import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'

export default function Navbar() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    // TODO: Implement logout logic
    navigate('/')
  }

  return (
    <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to={user ? '/dashboard' : '/'} className="flex items-center gap-3 hover:opacity-80 transition">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-600 text-sm font-bold text-white shadow-sm">
            CS
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-white">CyberSphere</p>
            <p className="text-xs text-slate-400">Advanced Cybersecurity Platform</p>
          </div>
        </Link>

        {/* Navigation */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              {/* Authenticated user navigation */}
              <Link
                to="/tools"
                className="text-sm font-medium text-slate-300 transition hover:text-cyan-400"
              >
                My Tools
              </Link>

              <div className="flex items-center gap-3 border-l border-slate-700 pl-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-600/20 text-cyan-300 border border-cyan-600/50">
                  <span className="text-xs font-semibold">{user.email?.[0]?.toUpperCase() || 'U'}</span>
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-slate-100">{user.email?.split('@')[0] || 'User'}</p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="rounded-full border border-slate-700 px-4 py-2 text-sm font-medium text-slate-100 transition hover:border-slate-600 hover:bg-slate-900"
              >
                Logout
              </button>
            </>
          ) : null}

          {!user ? (
            <>
              <Link
                to="/login"
                className="rounded-full border border-slate-700 bg-slate-900/50 px-4 py-2 text-sm font-medium text-slate-100 transition hover:border-slate-600 hover:bg-slate-800"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-cyan-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-cyan-500"
              >
                Get Started
              </Link>
            </>
          ) : null}
        </div>
      </div>
    </header>
  )
}
