import { ArrowRight, LoaderCircle, Mail } from 'lucide-react'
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
import {
  getEmailError,
  getNewPasswordError,
  MIN_PASSWORD_LENGTH,
} from '@/lib/auth-validation'

type RegisterErrors = {
  email?: string
  password?: string
  confirmPassword?: string
}

const actionButtonClassName =
  'h-11 w-full gap-2 rounded-xl px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring'

export function RegisterPage() {
  const { signUp, resendConfirmation, session, isLoading, configurationError } =
    useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<RegisterErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)
  const [isResending, setIsResending] = useState(false)
  const [resendError, setResendError] = useState<string | null>(null)
  const [resendMessage, setResendMessage] = useState<string | null>(null)
  const destination = getSafeRedirectPath(location.state)

  usePageTitle(pendingEmail ? 'Check your email' : 'Create account')

  if (isLoading) {
    return <AuthLoadingScreen />
  }

  if (session) {
    return <Navigate to={destination} replace />
  }

  if (configurationError) {
    return (
      <AuthLayout
        title="Create your account"
        description="Create an account to keep your library private to you."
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

  const handleConfirmPasswordChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    setConfirmPassword(event.target.value)
    setErrors((current) => ({ ...current, confirmPassword: undefined }))
    setFormError(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    let confirmPasswordError: string | undefined

    if (!confirmPassword) {
      confirmPasswordError = 'Confirm your password.'
    } else if (password !== confirmPassword) {
      confirmPasswordError = 'The passwords don’t match.'
    }

    const nextErrors: RegisterErrors = {
      email: getEmailError(email),
      password: getNewPasswordError(password),
      confirmPassword: confirmPasswordError,
    }

    setErrors(nextErrors)
    setFormError(null)

    if (
      nextErrors.email ||
      nextErrors.password ||
      nextErrors.confirmPassword
    ) {
      const firstInvalidField = nextErrors.email
        ? 'register-email'
        : nextErrors.password
          ? 'register-password'
          : 'register-confirm-password'

      document.getElementById(firstInvalidField)?.focus()
      return
    }

    setIsSubmitting(true)
    const result = await signUp(email, password)

    if (result.error) {
      setFormError(result.error)
      setIsSubmitting(false)
      return
    }

    if (result.requiresEmailConfirmation) {
      setPendingEmail(email.trim())
      setResendError(null)
      setResendMessage(null)
      setIsSubmitting(false)
    }
  }

  const handleResend = async () => {
    if (!pendingEmail || isResending) {
      return
    }

    setIsResending(true)
    setResendError(null)
    setResendMessage(null)
    const { error } = await resendConfirmation(pendingEmail)

    if (error) {
      setResendError(error)
    } else {
      setResendMessage(
        'If this address is waiting for confirmation, a new link is on its way. Check your inbox and spam folder.',
      )
    }

    setIsResending(false)
  }

  const handleUseDifferentEmail = () => {
    setPendingEmail(null)
    setEmail('')
    setPassword('')
    setConfirmPassword('')
    setErrors({})
    setFormError(null)
    setResendError(null)
    setResendMessage(null)
  }

  if (pendingEmail) {
    return (
      <AuthLayout
        title="Check your inbox"
        description="One click in the confirmation email finishes setting up your account."
      >
        <div className="mt-7 space-y-4">
          <AuthMessage tone="success">
            We sent a confirmation link to{' '}
            <span className="font-medium break-words">{pendingEmail}</span>.
            Open it in this browser to verify your email.
          </AuthMessage>

          {resendError ? (
            <AuthMessage tone="error">{resendError}</AuthMessage>
          ) : null}

          {resendMessage ? (
            <AuthMessage tone="info">{resendMessage}</AuthMessage>
          ) : null}

          <Button
            type="button"
            variant="outline"
            onClick={handleResend}
            disabled={isResending}
            className={actionButtonClassName}
          >
            {isResending ? (
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Mail className="size-4" aria-hidden="true" />
            )}
            {isResending ? 'Sending…' : 'Resend confirmation email'}
          </Button>

          <Button asChild className={actionButtonClassName}>
            <Link to="/login" state={location.state}>
              Back to sign in
            </Link>
          </Button>

          <p className="text-center text-xs leading-5 text-muted-foreground">
            Check your spam or promotions folder if the email doesn’t arrive.
          </p>

          <div className="text-center">
            <button
              type="button"
              onClick={handleUseDifferentEmail}
              className="inline-flex min-h-11 items-center justify-center rounded-lg px-3 text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary"
            >
              Use a different email
            </button>
          </div>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Create your account"
      description="Start a private home for the things you want to remember."
    >
      <form
        noValidate
        onSubmit={handleSubmit}
        aria-label="Create an account"
        aria-busy={isSubmitting}
        className="mt-7 space-y-5"
      >
        {formError ? (
          <AuthMessage tone="error">{formError}</AuthMessage>
        ) : null}

        <AuthField
          id="register-email"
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
          id="register-password"
          label="Password"
          type="password"
          name="password"
          value={password}
          onChange={handlePasswordChange}
          error={errors.password}
          help={`Use at least ${MIN_PASSWORD_LENGTH} characters.`}
          autoComplete="new-password"
          minLength={MIN_PASSWORD_LENGTH}
          required
        />

        <AuthField
          id="register-confirm-password"
          label="Confirm password"
          type="password"
          name="confirm-password"
          value={confirmPassword}
          onChange={handleConfirmPasswordChange}
          error={errors.confirmPassword}
          autoComplete="new-password"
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
            <ArrowRight className="size-4" aria-hidden="true" />
          )}
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          to="/login"
          state={location.state}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
