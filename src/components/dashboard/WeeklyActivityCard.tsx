import { useMemo } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { Memory } from '@/types/memory'

type WeeklyActivityCardProps = {
  memories: readonly Memory[]
}

type DayActivity = {
  key: string
  label: string
  count: number
}

function getDayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

export function WeeklyActivityCard({ memories }: WeeklyActivityCardProps) {
  const days = useMemo<DayActivity[]>(() => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const countsByDay = new Map<string, number>()
    const weekdayFormatter = new Intl.DateTimeFormat('en', {
      weekday: 'short',
    })

    for (const memory of memories) {
      const date = new Date(memory.createdAt)

      if (Number.isNaN(date.getTime())) {
        continue
      }

      const key = getDayKey(date)
      countsByDay.set(key, (countsByDay.get(key) ?? 0) + 1)
    }

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today)
      date.setDate(today.getDate() - (6 - index))
      const key = getDayKey(date)

      return {
        key,
        label: weekdayFormatter.format(date),
        count: countsByDay.get(key) ?? 0,
      }
    })
  }, [memories])

  const maxCount = Math.max(1, ...days.map((day) => day.count))
  const description = days
    .map((day) => `${day.label}: ${day.count}`)
    .join(', ')

  return (
    <Card className="h-full rounded-[1.4rem] border border-border/80 bg-card py-0 shadow-soft ring-0">
      <CardContent className="flex h-full flex-col p-5 sm:p-6">
        <h2 className="text-[1.1rem] font-semibold tracking-[-0.025em] text-foreground">
          Last 7 days
        </h2>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Memories added in the past week.
        </p>

        <div
          role="img"
          aria-label={`Memories added over the last seven days. ${description}.`}
          className="mt-6 flex h-36 items-end gap-2"
        >
          {days.map((day) => {
            const height =
              day.count === 0
                ? '4px'
                : `${Math.max(12, Math.round((day.count / maxCount) * 100))}%`

            return (
              <div
                key={day.key}
                className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
                aria-hidden="true"
              >
                <span
                  className={cn(
                    'text-[0.68rem] font-medium',
                    day.count === 0
                      ? 'text-muted-foreground/50'
                      : 'text-foreground',
                  )}
                >
                  {day.count}
                </span>
                <div className="flex h-24 w-full items-end justify-center">
                  <div
                    className={cn(
                      'w-full max-w-7 rounded-t-md',
                      day.count === 0 ? 'bg-muted' : 'bg-brand',
                    )}
                    style={{ height }}
                  />
                </div>
                <span className="text-[0.66rem] font-medium text-muted-foreground">
                  {day.label}
                </span>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
