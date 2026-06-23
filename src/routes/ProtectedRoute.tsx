import React from 'react'
import { Navigate } from 'react-router-dom'
import useAuthStore from '../store/auth.store'

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  // AppRouter handles conditional nav (TopNavbar/Navbar) at top level.
  // ProtectedRoute only gates access — render children directly.
  return <>{children}</>
}
