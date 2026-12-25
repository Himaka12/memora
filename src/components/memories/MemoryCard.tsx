import { ExternalLink, Heart, Star } from 'lucide-react'
import { Link } from 'react-router'
import { MemoryCover } from '@/components/memories/MemoryCover'
import { MEMORY_TYPE_META, formatMemoryStatus } from '@/lib/memory-meta'
import { memoryDetailsPath } from '@/lib/navigation'
import { cn } from '@/lib/utils'
import type { Memory } from '@/types/memory'

type MemoryCardProps = {
  memory: Memory
  onToggleFavorite: (memoryId: string) => void
  isNew?: boolean
}

const dateFormatter = new Intl.DateTimeFormat('en', {
  month: 'short',
  day: 'numeric',
})

const iconButtonClassName =
  'inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary'

function formatCreatedAt(createdAt: string): string {
  const date = new Date(createdAt)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return dateFormatter.format(date)
}

export function MemoryCard({
  memory,
  onToggleFavorite,
  isNew = false,
}: MemoryCardProps) {
  const typeMeta = MEMORY_TYPE_META[memory.itemType]
  const TypeIcon = typeMeta.icon
  const statusLabel = memory.status
    ? formatMemoryStatus(memory.status)
    : null
  const addedDate = formatCreatedAt(memory.createdAt)
  const visibleTags = memory.tags.slice(0, 2)
  const hiddenTagCount = memory.tags.length - visibleTags.length
  const favoriteLabel = memory.isFavorite
    ? `Remove “${memory.title}” from favorites`
    : `Add “${memory.title}” to favorites`

  return (
    <article
      className={cn(
        'flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-border/80 bg-card shadow-[0_1px_2px_0_rgba(32,33,36,0.02)]',
        isNew && 'border-brand/40 shadow-[0_0_0_3px_rgba(211,148,22,0.2)]',
      )}
    >
      <div className="relative">
        <MemoryCover memory={memory} />
        {isNew ? (
          <span className="absolute top-3 right-3 rounded-full border border-brand/15 bg-card/95 px-2.5 py-1 text-[0.65rem] font-semibold tracking-wide text-primary shadow-sm">
            Just added
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col px-5 pt-4 pb-3">
        <div className="flex min-h-6 flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[0.67rem] font-semibold tracking-[0.13em] text-muted-foreground uppercase">
            <TypeIcon
              className="size-3.5 text-brand"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            {typeMeta.label}
          </span>
          {statusLabel ? (
            <span className="rounded-full bg-muted px-2.5 py-1 text-[0.68rem] leading-none font-medium text-muted-foreground">
              {statusLabel}
            </span>
          ) : null}
        </div>

        <h3 className="mt-2 line-clamp-3 text-pretty text-[1.06rem] leading-snug font-semibold tracking-[-0.02em] break-words text-foreground">
          <Link
            to={memoryDetailsPath(memory.id)}
            className="rounded-sm underline-offset-4 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary"
          >
            {memory.title}
          </Link>
        </h3>

        {memory.description ? (
          <p className="mt-2 line-clamp-3 text-pretty text-[0.87rem] leading-6 text-muted-foreground">
            {memory.description}
          </p>
        ) : null}

        {visibleTags.length > 0 ? (
          <ul aria-label="Tags" className="mt-3.5 flex flex-wrap gap-1.5">
            {visibleTags.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-muted px-2.5 py-1 text-[0.68rem] font-medium text-muted-foreground"
              >
                {tag}
              </li>
            ))}
            {hiddenTagCount > 0 ? (
              <li className="rounded-full bg-muted px-2.5 py-1 text-[0.68rem] font-medium text-muted-foreground">
                +{hiddenTagCount}
              </li>
            ) : null}
          </ul>
        ) : null}

        <div className="mt-auto flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-4">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[0.72rem] leading-5 text-muted-foreground">
            {memory.rating !== null ? (
              <span className="inline-flex items-center gap-1 font-medium text-foreground">
                <Star
                  className="size-3.5 fill-brand text-brand"
                  aria-hidden="true"
                />
                <span className="sr-only">Rated </span>
                {memory.rating.toFixed(1)}
                <span className="sr-only"> out of 10</span>
              </span>
            ) : null}
            {memory.category ? (
              <span className="max-w-full truncate">{memory.category}</span>
            ) : null}
            {memory.category && addedDate ? (
              <span aria-hidden="true">·</span>
            ) : null}
            {addedDate ? (
              <time dateTime={memory.createdAt}>Added {addedDate}</time>
            ) : null}
          </div>

          <div className="-mr-2 flex shrink-0 items-center">
            {memory.sourceUrl ? (
              <a
                href={memory.sourceUrl}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={`Open source link for “${memory.title}” in a new tab`}
                title="Open source link"
                className={iconButtonClassName}
              >
                <ExternalLink
                  className="size-[1.05rem]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </a>
            ) : null}
            <button
              type="button"
              aria-label={favoriteLabel}
              aria-pressed={memory.isFavorite}
              onClick={() => onToggleFavorite(memory.id)}
              className={cn(
                iconButtonClassName,
                memory.isFavorite &&
                  'text-primary hover:bg-accent hover:text-primary',
              )}
            >
              <Heart
                className="size-[1.15rem]"
                fill={memory.isFavorite ? 'currentColor' : 'none'}
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
