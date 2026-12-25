import { ArrowLeft } from 'lucide-react'
import { Link, Navigate } from 'react-router'
import {
  AuthLayout,
  AuthLoadingScreen,
} from '@/components/auth/AuthLayout'
import { AuthMessage } from '@/components/auth/AuthMessage'
import { SupabaseSetupNotice } from '@/components/auth/SupabaseSetupNotice'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { usePageTitle } from '@/hooks/usePageTitle'

const actionButtonClassName =
  'h-11 w-full gap-2 rounded-xl px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring'

export function AuthCallbackPage() {
  usePageTitle('Confirming your email')

  const { session, isLoading, configurationError } = useAuth()

  if (isLoading) {
    return <AuthLoadingScreen label="Confirming your email…" />
  }

  if (session) {
    return <Navigate to="/" replace />
  }

  return (
    <AuthLayout
      title="We couldn’t confirm that link"
      description="It may have expired, or it may already have been used. Try signing in again or request a fresh confirmation email."
    >
      {configurationError ? (
        <SupabaseSetupNotice message={configurationError} />
      ) : (
        <div className="mt-7 space-y-4">
          <AuthMessage tone="info">
            If you’ve already confirmed your email, sign in with your email
            and password.
          </AuthMessage>
          <Button asChild className={actionButtonClassName}>
            <Link to="/login">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Go to sign in
            </Link>
          </Button>
          <p className="text-center text-xs leading-5 text-muted-foreground">
            Need a new link?{' '}
            <Link
              to="/register"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              Register again
            </Link>{' '}
            to resend it.
          </p>
        </div>
      )}
    </AuthLayout>
  )
}
