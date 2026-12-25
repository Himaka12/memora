import {
  ArrowLeft,
  ExternalLink,
  Heart,
  ImagePlus,
  LoaderCircle,
  Pencil,
  Star,
  Trash2,
} from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { MemoryCover } from '@/components/memories/MemoryCover'
import { MemoryEditForm } from '@/components/memories/MemoryEditForm'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageIntro } from '@/components/shared/PageIntro'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useMemories } from '@/hooks/useMemories'
import { usePageTitle } from '@/hooks/usePageTitle'
import { MEMORY_TYPE_META, WORKFLOW_META, formatMemoryStatus } from '@/lib/memory-meta'
import {
  COVER_FILE_ACCEPT,
  getCoverFileError,
} from '@/lib/memory-repository'
import { collectionDetailsPath } from '@/lib/navigation'
import { cn } from '@/lib/utils'

const dateFormatter = new Intl.DateTimeFormat('en', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
})

const actionButtonClassName =
  'h-11 gap-2 rounded-xl px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring'

function formatAddedDate(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return dateFormatter.format(date)
}

export function MemoryDetailPage() {
  const { memoryId } = useParams<{ memoryId: string }>()
  const {
    memories,
    collections,
    isLoading,
    toggleFavorite,
    deleteMemory,
    replaceCover,
    removeCover,
  } = useMemories()
  const navigate = useNavigate()
  const coverInputRef = useRef<HTMLInputElement>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isCoverBusy, setIsCoverBusy] = useState(false)
  const [coverError, setCoverError] = useState<string | null>(null)
  const memory = memoryId
    ? memories.find((candidate) => candidate.id === memoryId)
    : undefined

  usePageTitle(memory ? memory.title : 'Memory details')

  if (isLoading) {
    return (
      <>
        <PageIntro
          title="Memory details"
          description="Opening this memory…"
        />
        <div
          role="status"
          className="mt-8 flex min-h-40 items-center justify-center gap-3 rounded-[1.75rem] border border-border/80 bg-card px-5 text-muted-foreground shadow-soft"
        >
          <LoaderCircle
            className="size-5 animate-spin text-brand"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <span className="text-sm">Opening this memory…</span>
        </div>
      </>
    )
  }

  if (!memory) {
    return (
      <>
        <PageIntro
          title="Memory not found"
          description="It may have been deleted, or it may belong to another account."
        />
        <EmptyState
          className="mt-8"
          icon={ArrowLeft}
          title="This memory isn’t on the shelf"
          description="Head back to your library to find another one."
        >
          <Button asChild className={actionButtonClassName}>
            <Link to="/library">Back to library</Link>
          </Button>
        </EmptyState>
      </>
    )
  }

  const typeMeta = MEMORY_TYPE_META[memory.itemType]
  const TypeIcon = typeMeta.icon
  const workflowMeta = WORKFLOW_META[memory.workflowState]
  const addedDate = formatAddedDate(memory.createdAt)
  const statusLabel = memory.status
    ? formatMemoryStatus(memory.status)
    : null
  const memberships = collections.filter((collection) =>
    collection.itemIds.includes(memory.id),
  )

  const handleToggleFavorite = () => {
    void toggleFavorite(memory.id).catch(() => undefined)
  }

  const handleDelete = async () => {
    if (isDeleting) {
      return
    }

    const confirmed = window.confirm(
      `Delete “${memory.title}” permanently? This also removes its saved cover image.`,
    )

    if (!confirmed) {
      return
    }

    setIsDeleting(true)

    try {
      await deleteMemory(memory.id)
      navigate('/', { replace: true })
    } catch {
      setIsDeleting(false)
    }
  }

  const handleCoverChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file || isCoverBusy) {
      return
    }

    const validationError = getCoverFileError(file)

    if (validationError) {
      setCoverError(validationError)
      return
    }

    setCoverError(null)
    setIsCoverBusy(true)

    try {
      await replaceCover(memory.id, file)
    } catch (error) {
      setCoverError(
        error instanceof Error
          ? error.message
          : 'We couldn’t update this cover image. Please try again.',
      )
    } finally {
      setIsCoverBusy(false)
    }
  }

  const handleRemoveCover = async () => {
    if (isCoverBusy) {
      return
    }

    const confirmed = window.confirm('Remove this cover image?')

    if (!confirmed) {
      return
    }

    setCoverError(null)
    setIsCoverBusy(true)

    try {
      await removeCover(memory.id)
    } catch (error) {
      setCoverError(
        error instanceof Error
          ? error.message
          : 'We couldn’t remove this cover image. Please try again.',
      )
    } finally {
      setIsCoverBusy(false)
    }
  }

  return (
    <>
      <Link
        to="/library"
        className="inline-flex min-h-11 items-center gap-2 rounded-xl text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary"
      >
        <ArrowLeft className="size-4" strokeWidth={1.8} aria-hidden="true" />
        Back to library
      </Link>

      <PageIntro
        className="mt-4"
        title={memory.title}
        description={memory.description || 'A memory kept in your library.'}
      />

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsEditing((current) => !current)}
          disabled={isDeleting}
          className={actionButtonClassName}
        >
          <Pencil className="size-4" aria-hidden="true" />
          {isEditing ? 'Close editor' : 'Edit memory'}
        </Button>
        <button
          type="button"
          aria-pressed={memory.isFavorite}
          onClick={handleToggleFavorite}
          className={cn(
            'inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary',
            memory.isFavorite &&
              'border-brand/30 bg-accent text-primary hover:bg-accent hover:text-primary',
          )}
        >
          <Heart
            className="size-4"
            fill={memory.isFavorite ? 'currentColor' : 'none'}
            strokeWidth={1.8}
            aria-hidden="true"
          />
          {memory.isFavorite ? 'Favourite' : 'Add to favourites'}
        </button>
        <Button
          type="button"
          variant="destructive"
          onClick={handleDelete}
          disabled={isDeleting}
          className={cn(actionButtonClassName, 'ml-auto')}
        >
          {isDeleting ? (
            <LoaderCircle
              className="size-4 animate-spin"
              aria-hidden="true"
            />
          ) : (
            <Trash2 className="size-4" aria-hidden="true" />
          )}
          {isDeleting ? 'Deleting…' : 'Delete memory'}
        </Button>
      </div>

      {!isEditing ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <input
            ref={coverInputRef}
            type="file"
            accept={COVER_FILE_ACCEPT}
            onChange={handleCoverChange}
            className="hidden"
            aria-hidden="true"
            tabIndex={-1}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => coverInputRef.current?.click()}
            disabled={isCoverBusy || isDeleting}
            className="h-10 gap-2 rounded-xl px-3"
          >
            {isCoverBusy ? (
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <ImagePlus className="size-4" aria-hidden="true" />
            )}
            {isCoverBusy
              ? 'Working on cover…'
              : memory.imageUrl
                ? 'Replace cover'
                : 'Add cover'}
          </Button>
          {memory.imageUrl ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemoveCover}
              disabled={isCoverBusy || isDeleting}
              className="h-10 rounded-xl px-3 text-muted-foreground"
            >
              Remove cover
            </Button>
          ) : null}
        </div>
      ) : null}

      {coverError ? (
        <p role="alert" className="mt-3 text-sm leading-6 text-destructive">
          {coverError}
        </p>
      ) : null}

      {isEditing ? (
        <Card className="mt-7 max-w-4xl overflow-hidden rounded-[1.75rem] border border-border/80 bg-card py-0 shadow-soft ring-0">
          <CardContent className="p-5 sm:p-8">
            <MemoryEditForm
              memory={memory}
              onCancel={() => setIsEditing(false)}
              onSaved={() => setIsEditing(false)}
            />
          </CardContent>
        </Card>
      ) : (
        <Card className="mt-6 max-w-4xl overflow-hidden rounded-[1.75rem] border border-border/80 bg-card py-0 shadow-soft ring-0">
          <MemoryCover memory={memory} />
          <CardContent className="p-5 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 text-[0.67rem] font-semibold tracking-[0.13em] uppercase',
                  'text-muted-foreground',
                )}
              >
                <TypeIcon
                  className="size-3.5 text-brand"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                {typeMeta.label}
              </span>
              <span className="rounded-full bg-muted px-2.5 py-1 text-[0.68rem] leading-none font-medium text-muted-foreground">
                {workflowMeta.label}
              </span>
              {statusLabel ? (
                <span className="rounded-full bg-muted px-2.5 py-1 text-[0.68rem] leading-none font-medium text-muted-foreground">
                  {statusLabel}
                </span>
              ) : null}
              {memory.rating !== null ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
                  <Star
                    className="size-3.5 fill-brand text-brand"
                    aria-hidden="true"
                  />
                  {memory.rating.toFixed(1)} / 10
                </span>
              ) : null}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-5 text-muted-foreground">
              {memory.category ? <span>{memory.category}</span> : null}
              {memory.category && addedDate ? (
                <span aria-hidden="true">·</span>
              ) : null}
              {addedDate ? <time dateTime={memory.createdAt}>Added {addedDate}</time> : null}
            </div>

            {memory.tags.length > 0 ? (
              <ul aria-label="Tags" className="mt-4 flex flex-wrap gap-1.5">
                {memory.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full bg-muted px-2.5 py-1 text-[0.68rem] font-medium text-muted-foreground"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}

            <section className="mt-7 rounded-2xl border border-border/80 bg-muted/35 p-4">
              <h2 className="text-sm font-semibold text-foreground">
                Personal notes
              </h2>
              <p className="mt-2 text-sm leading-7 whitespace-pre-wrap text-muted-foreground">
                {memory.personalNotes ||
                  'No personal notes yet. Use Edit memory to add them.'}
              </p>
            </section>

            {memory.sourceUrl ? (
              <a
                href={memory.sourceUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary"
              >
                <ExternalLink className="size-4" aria-hidden="true" />
                Open source
              </a>
            ) : null}

            <section className="mt-7 border-t border-border/70 pt-5">
              <h2 className="text-sm font-semibold text-foreground">
                Collections
              </h2>
              {memberships.length > 0 ? (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {memberships.map((collection) => (
                    <li key={collection.id}>
                      <Link
                        to={collectionDetailsPath(collection.id)}
                        className="inline-flex min-h-9 items-center rounded-full bg-accent px-3 text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary"
                      >
                        {collection.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  Not in a collection yet.{' '}
                  <Link
                    to="/collections"
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Browse collections
                  </Link>
                </p>
              )}
            </section>
          </CardContent>
        </Card>
      )}
    </>
  )
}
