import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTheme } from '@/hooks/useTheme'
import { cn } from '@/lib/utils'

type ThemeToggleProps = {
  compact?: boolean
  className?: string
}

const focusRingClass =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary'

export function ThemeToggle({ compact = false, className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode'
  const Icon = isDark ? Sun : Moon

  if (compact) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={toggleTheme}
        aria-label={label}
        title={label}
        className={cn(
          'size-11 rounded-xl border border-border/80 bg-card/80 text-muted-foreground shadow-sm backdrop-blur-xl hover:border-brand/40 hover:bg-muted hover:text-foreground',
          focusRingClass,
          className,
        )}
      >
        <Icon className="size-4" strokeWidth={1.8} aria-hidden="true" />
      </Button>
    )
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={toggleTheme}
      aria-label={label}
      className={cn(
        'h-10 w-full justify-start gap-2 rounded-xl px-3 text-xs text-muted-foreground hover:text-foreground',
        focusRingClass,
        className,
      )}
    >
      <Icon className="size-3.5" strokeWidth={1.8} aria-hidden="true" />
      {isDark ? 'Light mode' : 'Dark mode'}
    </Button>
  )
}
