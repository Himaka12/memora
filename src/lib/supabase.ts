import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabasePublishableKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

function isServiceRoleJwt(key: string): boolean {
  const parts = key.split('.')

  if (parts.length !== 3) {
    return false
  }

  try {
    const payloadPart = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const paddedPayload = payloadPart.padEnd(
      Math.ceil(payloadPart.length / 4) * 4,
      '=',
    )
    const payload = JSON.parse(atob(paddedPayload)) as { role?: unknown }
    return payload.role === 'service_role'
  } catch {
    return false
  }
}

function getConfigurationError(): string | null {
  if (!supabaseUrl || !supabasePublishableKey) {
    return 'Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.local, then restart the development server.'
  }

  try {
    const parsedUrl = new URL(supabaseUrl)

    if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
      return 'VITE_SUPABASE_URL must be a valid http(s) URL. Copy the Project URL from the Supabase dashboard.'
    }
  } catch {
    return 'VITE_SUPABASE_URL is not a valid URL. Copy the Project URL from the Supabase dashboard.'
  }

  if (
    supabasePublishableKey.startsWith('sb_secret_') ||
    isServiceRoleJwt(supabasePublishableKey)
  ) {
    return 'The configured key appears to be a Supabase secret or service-role key. Replace it in .env.local with the publishable key. Secret keys must never be used in frontend code.'
  }

  return null
}

export const supabaseConfigurationError = getConfigurationError()

export const supabase: SupabaseClient<Database> | null =
  supabaseConfigurationError === null && supabaseUrl && supabasePublishableKey
    ? createClient<Database>(supabaseUrl, supabasePublishableKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    : null

export function getSupabaseClient(): SupabaseClient<Database> {
  if (!supabase) {
    throw new Error(
      supabaseConfigurationError ??
        'Supabase is not configured yet. Check .env.local and restart the app.',
    )
  }

  return supabase
}
