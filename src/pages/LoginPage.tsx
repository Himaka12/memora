import { LoaderCircle, LogIn } from 'lucide-react'
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { AuthField } from '@/components/auth/AuthField'
import {
  AuthLayout,
  AuthLoadingScreen,
} from '@/components/auth/AuthLayout'
import { AuthMessage } from '@/components/auth/AuthMessage'
import { SupabaseSetupNotice } from '@/components/auth/SupabaseSetupNotice'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { usePageTitle } from '@/hooks/usePageTitle'
import { getSafeRedirectPath } from '@/lib/auth-redirect'
import { getEmailError, getLoginPasswordError } from '@/lib/auth-validation'

type LoginErrors = {
  email?: string
  password?: string
}

const actionButtonClassName =
  'h-11 w-full gap-2 rounded-xl px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring'

export function LoginPage() {
  usePageTitle('Sign in')

  const { signIn, session, isLoading, configurationError } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<LoginErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const destination = getSafeRedirectPath(location.state)

  if (isLoading) {
    return <AuthLoadingScreen />
  }

  if (session) {
    return <Navigate to={destination} replace />
  }

  if (configurationError) {
    return (
      <AuthLayout
        title="Welcome back"
        description="Sign in to step back into your library."
      >
        <SupabaseSetupNotice message={configurationError} />
      </AuthLayout>
    )
  }

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value)
    setErrors((current) => ({ ...current, email: undefined }))
    setFormError(null)
  }

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value)
    setErrors((current) => ({ ...current, password: undefined }))
    setFormError(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    const nextErrors: LoginErrors = {
      email: getEmailError(email),
      password: getLoginPasswordError(password),
    }

    setErrors(nextErrors)
    setFormError(null)

    if (nextErrors.email || nextErrors.password) {
      document
        .getElementById(nextErrors.email ? 'login-email' : 'login-password')
        ?.focus()
      return
    }

    setIsSubmitting(true)
    const { error } = await signIn(email, password)

    if (error) {
      setFormError(error)
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to step back into your library."
    >
      <form
        noValidate
        onSubmit={handleSubmit}
        aria-label="Sign in"
        aria-busy={isSubmitting}
        className="mt-7 space-y-5"
      >
        {formError ? (
          <AuthMessage tone="error">{formError}</AuthMessage>
        ) : null}

        <AuthField
          id="login-email"
          label="Email"
          type="email"
          name="email"
          value={email}
          onChange={handleEmailChange}
          error={errors.email}
          placeholder="you@example.com"
          autoComplete="email"
          inputMode="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
        />

        <AuthField
          id="login-password"
          label="Password"
          type="password"
          name="password"
          value={password}
          onChange={handlePasswordChange}
          error={errors.password}
          autoComplete="current-password"
          required
        />

        <Button
          type="submit"
          disabled={isSubmitting}
          className={actionButtonClassName}
        >
          {isSubmitting ? (
            <LoaderCircle
              className="size-4 animate-spin"
              aria-hidden="true"
            />
          ) : (
            <LogIn className="size-4" aria-hidden="true" />
          )}
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to MEMORA?{' '}
        <Link
          to="/register"
          state={location.state}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}
