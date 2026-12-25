import { createContext } from 'react'
import type { Session, User } from '@supabase/supabase-js'

export type AuthActionResult = {
  error: string | null
}

export type SignUpResult = AuthActionResult & {
  requiresEmailConfirmation: boolean
}

export type AuthContextValue = {
  session: Session | null
  user: User | null
  isLoading: boolean
  configurationError: string | null
  signIn: (email: string, password: string) => Promise<AuthActionResult>
  signUp: (email: string, password: string) => Promise<SignUpResult>
  resendConfirmation: (email: string) => Promise<AuthActionResult>
  signOut: () => Promise<AuthActionResult>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
