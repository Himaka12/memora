import { AuthMessage } from '@/components/auth/AuthMessage'

type SupabaseSetupNoticeProps = {
  message: string
}

export function SupabaseSetupNotice({ message }: SupabaseSetupNoticeProps) {
  return (
    <div className="mt-7">
      <AuthMessage tone="error">
        <p className="font-medium">Finish configuring Supabase first</p>
        <p className="mt-1">{message}</p>
        <p className="mt-2 text-xs leading-5">
          See the Supabase authentication section in README.md for the safe
          setup steps.
        </p>
      </AuthMessage>
    </div>
  )
}
