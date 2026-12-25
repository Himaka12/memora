import { Navigate, Outlet, useLocation } from 'react-router'
import { AuthLoadingScreen } from '@/components/auth/AuthLayout'
import { MemoryProvider } from '@/context/MemoryProvider'
import { useAuth } from '@/hooks/useAuth'

export function ProtectedRoute() {
  const { session, isLoading, configurationError } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <AuthLoadingScreen />
  }

  if (!session || configurationError) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: `${location.pathname}${location.search}${location.hash}`,
        }}
      />
    )
  }

  return (
    <MemoryProvider>
      <Outlet />
    </MemoryProvider>
  )
}
