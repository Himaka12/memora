import { useState } from 'react'
import { MEMORY_TYPE_META } from '@/lib/memory-meta'
import { cn } from '@/lib/utils'
import type { Memory } from '@/types/memory'

type MemoryCoverProps = {
  memory: Pick<Memory, 'title' | 'itemType' | 'imageUrl'>
  className?: string
}

export function MemoryCover({ memory, className }: MemoryCoverProps) {
  const typeMeta = MEMORY_TYPE_META[memory.itemType]
  const TypeIcon = typeMeta.icon
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null)
  const showImage =
    memory.imageUrl !== null && failedImageUrl !== memory.imageUrl

  return (
    <div
      className={cn(
        'relative aspect-[16/10] overflow-hidden bg-muted',
        className,
      )}
    >
      {showImage ? (
        <img
          src={memory.imageUrl ?? undefined}
          alt={`${memory.title} cover`}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="size-full object-cover"
          onError={() => setFailedImageUrl(memory.imageUrl)}
        />
      ) : (
        <div
          className={cn(
            'relative flex size-full items-center justify-center',
            typeMeta.toneClassName,
          )}
        >
          <span
            aria-hidden="true"
            className="absolute -right-10 -bottom-14 size-44 rounded-full bg-white/35 blur-2xl dark:bg-white/10"
          />
          <span className="relative flex size-16 items-center justify-center rounded-2xl bg-white/60 shadow-[0_12px_30px_-16px_rgba(32,33,36,0.35)] ring-1 ring-black/5 dark:bg-white/10 dark:shadow-none dark:ring-white/10">
            <TypeIcon
              className="size-7"
              strokeWidth={1.65}
              aria-hidden="true"
            />
          </span>
        </div>
      )}
    </div>
  )
}
