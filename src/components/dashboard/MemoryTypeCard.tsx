import { Card, CardContent } from '@/components/ui/card'
import { MEMORY_TYPE_META } from '@/lib/memory-meta'
import { MEMORY_TYPES, type MemoryType } from '@/types/memory'

type MemoryTypeCardProps = {
  counts: Record<MemoryType, number>
  total: number
}

const typeColors: Record<MemoryType, string> = {
  image: '#f0c86a',
  link: '#d5a43a',
  note: '#e4b755',
  idea: '#f3d682',
  movie: '#c9972f',
  tv_show: '#e0b34d',
  music: '#edc465',
  product: '#b78a31',
  other: '#d8b15d',
}

export function MemoryTypeCard({ counts, total }: MemoryTypeCardProps) {
  const data = MEMORY_TYPES.map((memoryType) => ({
    type: memoryType,
    label: MEMORY_TYPE_META[memoryType].pluralLabel,
    value: counts[memoryType],
    color: typeColors[memoryType],
  })).filter((item) => item.value > 0)

  const radius = 38
  const circumference = 2 * Math.PI * radius
  const weightedData = data.map((item) => ({
    ...item,
    length: (item.value / total) * circumference,
  }))
  const segments = weightedData.map((item, index) => ({
    ...item,
    offset: weightedData
      .slice(0, index)
      .reduce((totalLength, previousItem) => totalLength + previousItem.length, 0),
  }))

  return (
    <Card className="h-full rounded-[1.4rem] border border-border/80 bg-card py-0 shadow-soft ring-0">
      <CardContent className="flex h-full flex-col p-5 sm:p-6">
        <h2 className="text-[1.1rem] font-semibold tracking-[-0.025em] text-foreground">
          Memory types
        </h2>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          What you tend to save.
        </p>

        <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
          <div className="relative size-40 shrink-0">
            <svg
              viewBox="0 0 100 100"
              role="img"
              aria-label={`Memory types: ${data.map((item) => `${item.label}: ${item.value}`).join(', ')}`}
              className="size-full -rotate-90"
            >
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                className="text-muted"
              />
              {segments.map((segment) => (
                <circle
                  key={segment.type}
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth="12"
                  strokeDasharray={`${segment.length} ${circumference - segment.length}`}
                  strokeDashoffset={-segment.offset}
                />
              ))}
            </svg>
            <div
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
              aria-hidden="true"
            >
              <span className="text-2xl leading-none font-semibold tracking-[-0.04em] text-foreground">
                {total}
              </span>
              <span className="mt-1 text-[0.67rem] font-medium text-muted-foreground">
                memories
              </span>
            </div>
          </div>

          <ul className="grid w-full min-w-0 grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
            {data.map((item) => (
              <li
                key={item.type}
                className="flex min-w-0 items-center justify-between gap-2 text-muted-foreground"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="font-medium text-foreground">{item.value}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
