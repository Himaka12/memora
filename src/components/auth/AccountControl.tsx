import { LoaderCircle, LogOut, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'

const focusRingClass =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary'

type AccountControlProps = {
  variant?: 'sidebar' | 'header'
}

export function AccountControl({ variant = 'sidebar' }: AccountControlProps) {
  const { user, signOut } = useAuth()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const label = isSigningOut ? 'Signing out…' : 'Sign out'

  const handleSignOut = async () => {
    if (isSigningOut) {
      return
    }

    setError(null)
    setIsSigningOut(true)
    const result = await signOut()

    if (result.error) {
      setError(result.error)
      setIsSigningOut(false)
    }
  }

  if (variant === 'header') {
    return (
      <div className="flex items-center">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={handleSignOut}
          disabled={isSigningOut}
          aria-label={label}
          title={error ?? label}
          className={cn(
            'size-11 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground',
            focusRingClass,
          )}
        >
          {isSigningOut ? (
            <LoaderCircle
              className="size-4 animate-spin"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          ) : (
            <LogOut
              className="size-4"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          )}
        </Button>
        {error ? (
          <span role="alert" className="sr-only">
            {error}
          </span>
        ) : null}
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-border/80 bg-muted/40 p-3">
      <div className="flex items-center gap-2.5">
        <span
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-brand"
          aria-hidden="true"
        >
          <UserRound className="size-4" strokeWidth={1.8} />
        </span>
        <div className="min-w-0">
          <p className="text-[0.65rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Signed in
          </p>
          <p
            className="truncate text-xs font-medium text-foreground"
            title={user?.email ?? undefined}
          >
            {user?.email ?? 'Your account'}
          </p>
        </div>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleSignOut}
        disabled={isSigningOut}
        className={cn(
          'mt-2.5 h-9 w-full justify-start gap-2 rounded-lg px-2 text-xs text-muted-foreground hover:bg-card hover:text-foreground',
          focusRingClass,
        )}
      >
        {isSigningOut ? (
          <LoaderCircle
            className="size-3.5 animate-spin"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        ) : (
          <LogOut
            className="size-3.5"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        )}
        {label}
      </Button>
      {error ? (
        <p role="alert" className="mt-2 px-2 text-xs leading-5 text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
