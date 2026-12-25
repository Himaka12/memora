import { useId } from 'react'
import { MemoryCard } from '@/components/memories/MemoryCard'
import { WORKFLOW_META } from '@/lib/memory-meta'
import { cn } from '@/lib/utils'
import type { Memory, WorkflowState } from '@/types/memory'

type MemorySectionProps = {
  state: WorkflowState
  memories: Memory[]
  onToggleFavorite: (memoryId: string) => void
  newMemoryId?: string | null
  className?: string
}

export function MemorySection({
  state,
  memories,
  onToggleFavorite,
  newMemoryId = null,
  className,
}: MemorySectionProps) {
  const headingId = useId()
  const meta = WORKFLOW_META[state]
  const StateIcon = meta.icon

  if (memories.length === 0) {
    return null
  }

  return (
    <section aria-labelledby={headingId} className={cn(className)}>
      <div className="flex items-start gap-3">
        <span
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-xl',
            meta.toneClassName,
          )}
          aria-hidden="true"
        >
          <StateIcon className="size-[1.05rem]" strokeWidth={1.8} />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2.5">
            <h2
              id={headingId}
              className="text-xl font-semibold tracking-[-0.025em] text-foreground sm:text-[1.35rem]"
            >
              {meta.label}
            </h2>
            <span className="text-sm text-muted-foreground">
              {memories.length} {memories.length === 1 ? 'memory' : 'memories'}
            </span>
          </div>
          <p className="mt-1 text-[0.82rem] leading-5 text-muted-foreground">
            {meta.description}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {memories.map((memory) => (
          <MemoryCard
            key={memory.id}
            memory={memory}
            onToggleFavorite={onToggleFavorite}
            isNew={memory.id === newMemoryId}
          />
        ))}
      </div>
    </section>
  )
}
