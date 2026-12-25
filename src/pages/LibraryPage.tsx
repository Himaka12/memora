import {
  Check,
  CircleAlert,
  LibraryBig,
  LoaderCircle,
  Plus,
  RotateCcw,
  SearchX,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { LibraryFilters } from '@/components/memories/LibraryFilters'
import { MemorySection } from '@/components/memories/MemorySection'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageIntro } from '@/components/shared/PageIntro'
import { Button } from '@/components/ui/button'
import { useMemories } from '@/hooks/useMemories'
import { usePageTitle } from '@/hooks/usePageTitle'
import {
  EMPTY_MEMORY_FILTERS,
  filterMemories,
  getMemoryCategories,
  sortMemoriesNewestFirst,
  type MemoryFilters,
} from '@/lib/library-filters'
import { WORKFLOW_META } from '@/lib/memory-meta'
import { addMemoryPath } from '@/lib/navigation'
import { WORKFLOW_STATES } from '@/types/memory'

function getCreatedMemoryId(state: unknown): string | null {
  if (
    typeof state !== 'object' ||
    state === null ||
    !('createdMemoryId' in state)
  ) {
    return null
  }

  return typeof state.createdMemoryId === 'string'
    ? state.createdMemoryId
    : null
}

function getCreatedMemoryWarning(state: unknown): string | null {
  if (
    typeof state !== 'object' ||
    state === null ||
    !('createdMemoryWarning' in state)
  ) {
    return null
  }

  return typeof state.createdMemoryWarning === 'string'
    ? state.createdMemoryWarning
    : null
}

const actionButtonClassName =
  'h-11 w-full gap-2 rounded-xl px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring sm:w-auto'

export function LibraryPage() {
  usePageTitle('Library')

  const {
    memories,
    toggleFavorite,
    isLoading,
    error,
    refreshLibrary,
  } = useMemories()
  const location = useLocation()
  const navigate = useNavigate()
  const createdMemoryId = getCreatedMemoryId(location.state)
  const createdMemoryWarning = getCreatedMemoryWarning(location.state)
  const createdMemory =
    memories.find((memory) => memory.id === createdMemoryId) ?? null
  const [noticeVisible, setNoticeVisible] = useState(createdMemory !== null)
  const [filters, setFilters] = useState<MemoryFilters>(() => ({
    ...EMPTY_MEMORY_FILTERS,
    workflowState: createdMemory?.workflowState ?? 'all',
  }))

  const categories = useMemo(() => getMemoryCategories(memories), [memories])
  const visibleMemories = useMemo(
    () => sortMemoriesNewestFirst(filterMemories(memories, filters)),
    [memories, filters],
  )
  const visibleWorkflowStates =
    filters.workflowState === 'all'
      ? WORKFLOW_STATES
      : [filters.workflowState]
  const sections = visibleWorkflowStates.map((state) => ({
    state,
    memories: visibleMemories.filter(
      (memory) => memory.workflowState === state,
    ),
  }))
  const newMemoryId =
    noticeVisible && createdMemory ? createdMemory.id : null

  const clearFilters = () => {
    setFilters({ ...EMPTY_MEMORY_FILTERS })
  }

  const dismissNotice = () => {
    setNoticeVisible(false)

    if (createdMemoryId) {
      navigate(`${location.pathname}${location.search}`, {
        replace: true,
        state: null,
      })
    }
  }

  const handleToggleFavorite = (memoryId: string) => {
    void toggleFavorite(memoryId).catch(() => undefined)
  }

  const handleRetry = () => {
    void refreshLibrary().catch(() => undefined)
  }

  return (
    <>
      <PageIntro
        title="Your library"
        description="A calm home for the films, music, ideas, and little discoveries you want to keep close."
      />

      <p className="mt-3 flex items-start gap-1.5 text-xs leading-5 text-muted-foreground sm:items-center">
        <ShieldCheck
          className="mt-0.5 size-3.5 shrink-0 sm:mt-0"
          strokeWidth={1.8}
          aria-hidden="true"
        />
        Your memories are saved privately to your account.
      </p>

      {noticeVisible && createdMemory ? (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-brand/20 bg-accent px-4 py-3.5 sm:mt-6 sm:items-center">
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-card text-primary ring-1 ring-brand/10"
            aria-hidden="true"
          >
            <Check className="size-4" strokeWidth={2.2} />
          </span>
          <div className="min-w-0 flex-1" aria-live="polite">
            <p className="text-sm font-medium text-foreground">
              Memory added.
            </p>
            <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
              “{createdMemory.title}” is now in{' '}
              {WORKFLOW_META[createdMemory.workflowState].label}.
            </p>
            {createdMemoryWarning ? (
              <p
                role="alert"
                className="mt-1 text-xs leading-5 text-destructive"
              >
                {createdMemoryWarning}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            aria-label="Dismiss memory added message"
            onClick={dismissNotice}
            className="-my-2 -mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-card/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {isLoading ? (
        <div
          role="status"
          className="mt-8 flex min-h-44 flex-col items-center justify-center gap-3 rounded-[1.75rem] border border-border/80 bg-card px-5 text-center shadow-soft sm:mt-10"
        >
          <LoaderCircle
            className="size-5 animate-spin text-brand"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <p className="text-sm text-muted-foreground">
            Opening your library…
          </p>
        </div>
      ) : error && memories.length === 0 ? (
        <EmptyState
          className="mt-8"
          icon={CircleAlert}
          title="We couldn’t load your library"
          description="Check your connection and try again. Your saved memories are safe."
        >
          <Button
            type="button"
            onClick={handleRetry}
            className={actionButtonClassName}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </EmptyState>
      ) : (
        <>
          <LibraryFilters
            filters={filters}
            categories={categories}
            onChange={setFilters}
            onClear={clearFilters}
          />

          {memories.length === 0 ? (
        <EmptyState
          className="mt-8"
          icon={LibraryBig}
          title="Your library is ready for its first memory"
          description="Add a film, a song, a useful link, or a small idea. It will be waiting for you here."
        >
          <Button asChild className={actionButtonClassName}>
            <Link to={addMemoryPath}>
              <Plus className="size-4" aria-hidden="true" />
              Add a memory
            </Link>
          </Button>
        </EmptyState>
          ) : visibleMemories.length === 0 ? (
        <EmptyState
          className="mt-8"
          icon={SearchX}
          title="Nothing matches just yet"
          description="Try a different word or loosen a filter — the memory may still be in your library."
        >
          <Button
            type="button"
            variant="outline"
            onClick={clearFilters}
            className={actionButtonClassName}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Clear search and filters
          </Button>
        </EmptyState>
          ) : (
            <div className="mt-8 space-y-11 sm:mt-10">
              {sections.map(({ state, memories: sectionMemories }) => (
                <MemorySection
                  key={state}
                  state={state}
                  memories={sectionMemories}
                  onToggleFavorite={handleToggleFavorite}
                  newMemoryId={newMemoryId}
                />
              ))}
            </div>
          )}
        </>
      )}
    </>
  )
}
