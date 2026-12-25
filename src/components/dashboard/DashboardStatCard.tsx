import type { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type DashboardStatCardProps = {
  label: string
  value: number
  hint: string
  icon: LucideIcon
  iconClassName: string
}

export function DashboardStatCard({
  label,
  value,
  hint,
  icon: Icon,
  iconClassName,
}: DashboardStatCardProps) {
  return (
    <Card className="rounded-[1.4rem] border border-border/80 bg-card py-0 shadow-[0_12px_40px_-30px_rgba(32,33,36,0.3)] ring-0 dark:shadow-none">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.68rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              {label}
            </p>
            <p className="mt-2.5 text-[2rem] leading-none font-semibold tracking-[-0.04em] text-foreground">
              {value.toLocaleString('en')}
            </p>
          </div>
          <span
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-xl',
              iconClassName,
            )}
            aria-hidden="true"
          >
            <Icon className="size-[1.1rem]" strokeWidth={1.8} />
          </span>
        </div>
        <p className="mt-4 text-xs leading-5 text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  )
}
