import {
  ArrowRight,
  Heart,
  ImagePlus,
  Inbox,
  Layers3,
  LibraryBig,
  LoaderCircle,
  Plus,
  Sparkles,
} from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router'
import { DashboardStatCard } from '@/components/dashboard/DashboardStatCard'
import { LibraryFlowCard } from '@/components/dashboard/LibraryFlowCard'
import { MemoryTypeCard } from '@/components/dashboard/MemoryTypeCard'
import { WeeklyActivityCard } from '@/components/dashboard/WeeklyActivityCard'
import { MemoryCard } from '@/components/memories/MemoryCard'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageIntro } from '@/components/shared/PageIntro'
import { Button } from '@/components/ui/button'
import { useMemories } from '@/hooks/useMemories'
import { usePageTitle } from '@/hooks/usePageTitle'
import { sortMemoriesNewestFirst } from '@/lib/library-filters'
import { addMemoryPath } from '@/lib/navigation'
import {
  MEMORY_TYPES,
  WORKFLOW_STATES,
  type MemoryType,
  type WorkflowState,
} from '@/types/memory'

const actionButtonClassName =
  'h-11 w-full gap-2 rounded-xl px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring sm:w-auto'

export function DashboardPage() {
  usePageTitle('Dashboard')

  const { memories, collections, isLoading, toggleFavorite } = useMemories()

  const summary = useMemo(() => {
    const now = new Date()
    const workflowCounts = Object.fromEntries(
      WORKFLOW_STATES.map((state) => [state, 0]),
    ) as Record<WorkflowState, number>
    const typeCounts = Object.fromEntries(
      MEMORY_TYPES.map((type) => [type, 0]),
    ) as Record<MemoryType, number>
    let favoriteCount = 0
    let thisMonth = 0

    for (const memory of memories) {
      workflowCounts[memory.workflowState] += 1
      typeCounts[memory.itemType] += 1

      if (memory.isFavorite) {
        favoriteCount += 1
      }

      const createdAt = new Date(memory.createdAt)

      if (
        !Number.isNaN(createdAt.getTime()) &&
        createdAt.getMonth() === now.getMonth() &&
        createdAt.getFullYear() === now.getFullYear()
      ) {
        thisMonth += 1
      }
    }

    return { workflowCounts, typeCounts, favoriteCount, thisMonth }
  }, [memories])

  const recentMemories = useMemo(
    () => sortMemoriesNewestFirst(memories).slice(0, 3),
    [memories],
  )

  const handleToggleFavorite = (memoryId: string) => {
    void toggleFavorite(memoryId).catch(() => undefined)
  }

  if (isLoading) {
    return (
      <>
        <PageIntro
          title="Your library at a glance"
          description="A calm view of what you’ve saved, where it lives, and what to revisit next."
        />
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
            Opening your dashboard…
          </p>
        </div>
      </>
    )
  }

  const favoriteShare =
    memories.length === 0
      ? 0
      : Math.round((summary.favoriteCount / memories.length) * 100)

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PageIntro
          title="Your library at a glance"
          description="A calm view of what you’ve saved, where it lives, and what to revisit next."
        />
        <Button asChild className={actionButtonClassName}>
          <Link to={addMemoryPath}>
            <Plus className="size-4" aria-hidden="true" />
            Add memory
          </Link>
        </Button>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          label="All memories"
          value={memories.length}
          hint={
            summary.thisMonth === 0
              ? 'Nothing added this month yet'
              : `${summary.thisMonth} added this month`
          }
          icon={LibraryBig}
          iconClassName="bg-accent text-brand"
        />
        <DashboardStatCard
          label="Favourites"
          value={summary.favoriteCount}
          hint={
            summary.favoriteCount === 0
              ? 'Heart a memory to keep it close'
              : `${favoriteShare}% of your library`
          }
          icon={Heart}
          iconClassName="bg-accent text-brand"
        />
        <DashboardStatCard
          label="Inbox"
          value={summary.workflowCounts.inbox}
          hint={
            summary.workflowCounts.inbox === 0
              ? 'Nothing waiting to be sorted'
              : 'Waiting for a second look'
          }
          icon={Inbox}
          iconClassName="bg-accent text-brand"
        />
        <DashboardStatCard
          label="Collections"
          value={collections.length}
          hint="Groups that keep related memories together"
          icon={Layers3}
          iconClassName="bg-accent text-brand"
        />
      </div>

      <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
        <ImagePlus
          className="mt-0.5 size-3.5 shrink-0"
          strokeWidth={1.8}
          aria-hidden="true"
        />
        Quick capture: drag a Mac screenshot preview into this window. It will
        be saved to your Inbox and tagged “screenshot”.
      </p>

      {memories.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={Sparkles}
          title="Your dashboard is ready for its first memory"
          description="Add a film, a song, a useful link, or a small idea. As your library grows, this view will show your patterns and progress."
        >
          <Button asChild className={actionButtonClassName}>
            <Link to={addMemoryPath}>
              <Plus className="size-4" aria-hidden="true" />
              Add your first memory
            </Link>
          </Button>
        </EmptyState>
      ) : (
        <>
          <div className="mt-5 grid gap-5 xl:grid-cols-3">
            <LibraryFlowCard
              counts={summary.workflowCounts}
              total={memories.length}
            />
            <WeeklyActivityCard memories={memories} />
            <MemoryTypeCard
              counts={summary.typeCounts}
              total={memories.length}
            />
          </div>

          <section aria-labelledby="recent-memories-heading" className="mt-10">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2
                  id="recent-memories-heading"
                  className="text-xl font-semibold tracking-[-0.025em] text-foreground sm:text-[1.35rem]"
                >
                  Recently added
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  The latest things you’ve kept.
                </p>
              </div>
              <Link
                to="/library"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary"
              >
                Open library
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {recentMemories.map((memory) => (
                <MemoryCard
                  key={memory.id}
                  memory={memory}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          </section>
        </>
      )}
    </>
  )
}
