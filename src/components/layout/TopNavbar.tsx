import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import useAuthStore from '../../store/auth.store'
import { getCurrentUser } from '../../api/auth.api'

export default function TopNavbar() {
  const userName = useAuthStore((state) => state.userName)
  const role = useAuthStore((state) => state.role)
  const logout = useAuthStore((state) => state.logout)
  const setUser = useAuthStore((state) => state.setUser)

  const handleLogout = () => {
    logout()
    window.location.href = '/'
  }

  useEffect(() => {
    let mounted = true
    const fetchUser = async () => {
      try {
        const user = await getCurrentUser()
        if (mounted && user) {
          setUser(user)
        }
      } catch (e) {
        // ignore - interceptor handles 401
      }
    }

    fetchUser()
    return () => {
      mounted = false
    }
  }, [setUser])

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-8">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/20 text-xs font-bold text-cyan-300">
              CS
            </div>
            <span className="hidden text-sm font-semibold text-white sm:inline">CyberSphere</span>
          </Link>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden flex-col items-end sm:flex">
            <p className="text-sm font-semibold text-white">{userName}</p>
            <p className="text-xs text-slate-400 uppercase tracking-wider">{role}</p>
          </div>

          <div className="flex items-center gap-3 border-l border-slate-800/80 pl-6">
            <Link
              to="/tools"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-900 hover:text-white"
            >
              My Tools
            </Link>
            <Link
              to="/profile"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 text-sm font-semibold text-white transition hover:from-cyan-400 hover:to-blue-500"
              title="Profile Settings"
            >
              {userName?.charAt(0).toUpperCase()}
            </Link>
            <button
              onClick={handleLogout}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition hover:bg-slate-900 hover:text-red-300"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
