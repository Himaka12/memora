import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type EmptyStateProps = {
  icon: LucideIcon
  title: string
  description: string
  children?: ReactNode
  className?: string
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  children,
  className,
}: EmptyStateProps) {
  return (
    <Card
      className={cn(
        'gap-0 rounded-[1.75rem] border border-border/80 bg-card py-0 shadow-soft ring-0',
        className,
      )}
    >
      <CardContent className="flex flex-col items-center px-6 py-12 text-center sm:px-10 sm:py-16">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-brand">
          <Icon className="size-6" strokeWidth={1.8} aria-hidden="true" />
        </span>
        <h2 className="mt-6 max-w-xl text-balance text-2xl font-semibold tracking-[-0.03em] text-foreground">
          {title}
        </h2>
        <p className="mt-3 max-w-lg text-pretty text-[0.95rem] leading-7 text-muted-foreground">
          {description}
        </p>
        {children ? (
          <div className="mt-7 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            {children}
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
