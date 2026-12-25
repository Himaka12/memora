import { CircleAlert, CircleCheck, Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type AuthMessageProps = {
  tone: 'error' | 'success' | 'info'
  children: ReactNode
}

const toneClassName = {
  error: 'border-destructive/20 bg-destructive/5 text-destructive',
  success: 'border-brand/20 bg-accent text-foreground',
  info: 'border-border bg-muted/60 text-muted-foreground',
} as const

const iconClassName = {
  error: 'text-destructive',
  success: 'text-brand',
  info: 'text-muted-foreground',
} as const

export function AuthMessage({ tone, children }: AuthMessageProps) {
  const Icon =
    tone === 'error' ? CircleAlert : tone === 'success' ? CircleCheck : Info

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-sm leading-6',
        toneClassName[tone],
      )}
    >
      <Icon
        className={cn('mt-1 size-4 shrink-0', iconClassName[tone])}
        strokeWidth={1.8}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
