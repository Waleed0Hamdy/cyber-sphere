import { useEffect } from 'react'
import useAuthStore from '../store/auth.store'

export default function useAuth() {
  const { user, setAuth } = useAuthStore()

  useEffect(() => {
    // Placeholder: load auth from storage
    const stored = null
    if (stored) setAuth(stored)
  }, [setAuth])

  return { user }
}
