import type { AuthError, Session } from '@supabase/supabase-js'
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  AuthContext,
  type AuthActionResult,
  type AuthContextValue,
  type SignUpResult,
} from '@/context/auth-context'
import { AUTH_CALLBACK_PATH } from '@/lib/auth-redirect'
import { supabase, supabaseConfigurationError } from '@/lib/supabase'

const UNREACHABLE_MESSAGE =
  'We couldn’t reach Supabase. Check your connection and try again.'

function getAuthErrorMessage(error: AuthError): string {
  switch (error.code) {
    case 'invalid_credentials':
      return 'The email or password is incorrect. Please check both and try again.'
    case 'email_not_confirmed':
      return 'Please confirm your email address before signing in. Check your inbox for the confirmation link.'
    case 'user_already_exists':
    case 'email_exists':
      return 'An account with this email already exists. Try signing in instead.'
    case 'weak_password':
      return error.message || 'Choose a stronger password and try again.'
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'Too many attempts. Please wait a moment and try again.'
    case 'email_address_invalid':
    case 'validation_failed':
      return 'Check that your email address and password are valid.'
    case 'email_address_not_authorized':
      return 'That email address is not allowed to sign up for this project.'
    case 'email_provider_disabled':
    case 'signup_disabled':
      return 'Email sign-up is currently turned off for this project.'
    case 'otp_expired':
      return 'That confirmation link has expired. Request a new one and try again.'
    default:
      break
  }

  if (error.status === 429) {
    return 'Too many attempts. Please wait a moment and try again.'
  }

  const lowerMessage = error.message.toLowerCase()

  if (
    lowerMessage.includes('failed to fetch') ||
    lowerMessage.includes('network')
  ) {
    return UNREACHABLE_MESSAGE
  }

  return error.message || 'Something went wrong. Please try again.'
}

function getEmailRedirectTo(): string {
  return new URL(AUTH_CALLBACK_PATH, window.location.origin).toString()
}

type AuthProviderProps = {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(supabase !== null)

  useEffect(() => {
    if (!supabase) {
      return
    }

    let isActive = true
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isActive) {
        return
      }

      setSession(nextSession)
      setIsLoading(false)
    })

    supabase.auth
      .getSession()
      .then(({ data: { session: restoredSession }, error }) => {
        if (!isActive) {
          return
        }

        if (!error) {
          setSession(restoredSession)
        }

        setIsLoading(false)
      })
      .catch(() => {
        if (isActive) {
          setIsLoading(false)
        }
      })

    return () => {
      isActive = false
      subscription.unsubscribe()
    }
  }, [])

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return {
          error:
            supabaseConfigurationError ??
            'Supabase is not configured yet. Check .env.local and restart the app.',
        }
      }

      try {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })

        return { error: error ? getAuthErrorMessage(error) : null }
      } catch {
        return { error: UNREACHABLE_MESSAGE }
      }
    },
    [],
  )

  const signUp = useCallback(
    async (email: string, password: string): Promise<SignUpResult> => {
      if (!supabase) {
        return {
          error:
            supabaseConfigurationError ??
            'Supabase is not configured yet. Check .env.local and restart the app.',
          requiresEmailConfirmation: false,
        }
      }

      try {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: getEmailRedirectTo(),
          },
        })

        if (error) {
          return {
            error: getAuthErrorMessage(error),
            requiresEmailConfirmation: false,
          }
        }

        if (data.user?.identities?.length === 0) {
          return {
            error:
              'An account with this email already exists. Try signing in instead.',
            requiresEmailConfirmation: false,
          }
        }

        return {
          error: null,
          requiresEmailConfirmation: data.session === null,
        }
      } catch {
        return {
          error: UNREACHABLE_MESSAGE,
          requiresEmailConfirmation: false,
        }
      }
    },
    [],
  )

  const resendConfirmation = useCallback(
    async (email: string): Promise<AuthActionResult> => {
      if (!supabase) {
        return {
          error:
            supabaseConfigurationError ??
            'Supabase is not configured yet. Check .env.local and restart the app.',
        }
      }

      try {
        const { error } = await supabase.auth.resend({
          type: 'signup',
          email: email.trim(),
          options: {
            emailRedirectTo: getEmailRedirectTo(),
          },
        })

        return { error: error ? getAuthErrorMessage(error) : null }
      } catch {
        return { error: UNREACHABLE_MESSAGE }
      }
    },
    [],
  )

  const signOut = useCallback(async (): Promise<AuthActionResult> => {
    if (!supabase) {
      return {
        error:
          supabaseConfigurationError ??
          'Supabase is not configured yet. Check .env.local and restart the app.',
      }
    }

    try {
      const { error } = await supabase.auth.signOut()
      return { error: error ? getAuthErrorMessage(error) : null }
    } catch {
      return { error: UNREACHABLE_MESSAGE }
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isLoading,
      configurationError: supabaseConfigurationError,
      signIn,
      signUp,
      resendConfirmation,
      signOut,
    }),
    [session, isLoading, signIn, signUp, resendConfirmation, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
