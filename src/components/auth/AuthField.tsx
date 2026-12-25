import type { InputHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

const inputClassName =
  'w-full rounded-xl border border-border bg-card px-3.5 text-sm text-foreground shadow-[0_1px_2px_0_rgba(32,33,36,0.02)] outline-none transition-colors placeholder:text-muted-foreground focus:border-ring aria-invalid:border-destructive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary'

type AuthFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'id' | 'className' | 'aria-invalid' | 'aria-describedby'
> & {
  id: string
  label: string
  error?: string
  help?: string
}

export function AuthField({
  id,
  label,
  error,
  help,
  ...inputProps
}: AuthFieldProps) {
  const describedBy =
    [help ? `${id}-help` : null, error ? `${id}-error` : null]
      .filter(Boolean)
      .join(' ') || undefined

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={id}
          className="text-sm font-medium text-foreground"
        >
          {label}
        </label>
        <span className="text-xs font-normal text-muted-foreground">
          Required
        </span>
      </div>
      <input
        {...inputProps}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(inputClassName, 'mt-2 h-11')}
      />
      {help ? (
        <p
          id={`${id}-help`}
          className="mt-1.5 text-xs leading-5 text-muted-foreground"
        >
          {help}
        </p>
      ) : null}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-xs leading-5 font-medium text-destructive"
        >
          {error}
        </p>
      ) : null}
    </div>
  )
}
