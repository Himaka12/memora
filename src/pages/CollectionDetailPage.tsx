import {
  ArrowLeft,
  Layers3,
  LoaderCircle,
  Pencil,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { CollectionForm } from '@/components/collections/CollectionForm'
import { MemoryCard } from '@/components/memories/MemoryCard'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageIntro } from '@/components/shared/PageIntro'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useMemories } from '@/hooks/useMemories'
import { usePageTitle } from '@/hooks/usePageTitle'
import { MEMORY_TYPE_META } from '@/lib/memory-meta'
import type { CollectionInput } from '@/types/collection'
import type { Memory } from '@/types/memory'

const actionButtonClassName =
  'h-11 gap-2 rounded-xl px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring'

export function CollectionDetailPage() {
  const { collectionId } = useParams<{ collectionId: string }>()
  const {
    collections,
    memories,
    isLoading,
    updateCollection,
    deleteCollection,
    addMemoryToCollection,
    removeMemoryFromCollection,
    toggleFavorite,
  } = useMemories()
  const navigate = useNavigate()
  const [isEditing, setIsEditing] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [busyMemoryId, setBusyMemoryId] = useState<string | null>(null)
  const collection = collectionId
    ? collections.find((candidate) => candidate.id === collectionId)
    : undefined

  usePageTitle(collection ? collection.name : 'Collection')

  if (isLoading) {
    return (
      <>
        <PageIntro title="Collection" description="Opening this collection…" />
        <div
          role="status"
          className="mt-8 flex min-h-40 items-center justify-center gap-3 rounded-[1.75rem] border border-border/80 bg-card px-5 text-muted-foreground shadow-soft"
        >
          <LoaderCircle
            className="size-5 animate-spin text-brand"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <span className="text-sm">Opening this collection…</span>
        </div>
      </>
    )
  }

  if (!collection) {
    return (
      <>
        <PageIntro
          title="Collection not found"
          description="It may have been deleted, or it may belong to another account."
        />
        <EmptyState
          className="mt-8"
          icon={Layers3}
          title="This collection isn’t here"
          description="Head back to Collections to find another one."
        >
          <Button asChild className={actionButtonClassName}>
            <Link to="/collections">Back to collections</Link>
          </Button>
        </EmptyState>
      </>
    )
  }

  const members = collection.itemIds
    .map((id) => memories.find((memory) => memory.id === id))
    .filter((memory): memory is Memory => memory !== undefined)

  const handleUpdate = async (input: CollectionInput) => {
    await updateCollection(collection.id, input)
    setIsEditing(false)
  }

  const handleDelete = async () => {
    if (isDeleting) {
      return
    }

    const confirmed = window.confirm(
      `Delete the collection “${collection.name}”? The memories inside it will stay in your library.`,
    )

    if (!confirmed) {
      return
    }

    setIsDeleting(true)

    try {
      await deleteCollection(collection.id)
      navigate('/collections', { replace: true })
    } catch {
      setIsDeleting(false)
    }
  }

  const handleToggleFavorite = (memoryId: string) => {
    void toggleFavorite(memoryId).catch(() => undefined)
  }

  const handleToggleMembership = async (
    memoryId: string,
    shouldBeIncluded: boolean,
  ) => {
    if (busyMemoryId) {
      return
    }

    setBusyMemoryId(memoryId)

    try {
      if (shouldBeIncluded) {
        await addMemoryToCollection(collection.id, memoryId)
      } else {
        await removeMemoryFromCollection(collection.id, memoryId)
      }
    } catch {
      // The provider's notice explains what went wrong.
    } finally {
      setBusyMemoryId(null)
    }
  }

  return (
    <>
      <Link
        to="/collections"
        className="inline-flex min-h-11 items-center gap-2 rounded-xl text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary"
      >
        <ArrowLeft className="size-4" strokeWidth={1.8} aria-hidden="true" />
        Back to collections
      </Link>

      <PageIntro
        className="mt-4"
        title={collection.name}
        description={
          collection.description || 'A collection of related memories.'
        }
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
          {isEditing ? 'Close editor' : 'Edit collection'}
        </Button>
        <Button
          type="button"
          variant="destructive"
          onClick={handleDelete}
          disabled={isDeleting}
          className={actionButtonClassName}
        >
          {isDeleting ? (
            <LoaderCircle
              className="size-4 animate-spin"
              aria-hidden="true"
            />
          ) : (
            <Trash2 className="size-4" aria-hidden="true" />
          )}
          {isDeleting ? 'Deleting…' : 'Delete collection'}
        </Button>
      </div>

      {isEditing ? (
        <Card className="mt-7 max-w-2xl overflow-hidden rounded-[1.75rem] border border-border/80 bg-card py-0 shadow-soft ring-0">
          <CardContent className="p-5 sm:p-8">
            <h2 className="text-xl font-semibold tracking-[-0.025em] text-foreground">
              Edit collection
            </h2>
            <div className="mt-5">
              <CollectionForm
                initialName={collection.name}
                initialDescription={collection.description}
                submitLabel="Save changes"
                onSubmit={handleUpdate}
                onCancel={() => setIsEditing(false)}
              />
            </div>
          </CardContent>
        </Card>
      ) : null}

      <section aria-labelledby="collection-memories-heading" className="mt-9">
        <h2
          id="collection-memories-heading"
          className="text-xl font-semibold tracking-[-0.025em] text-foreground sm:text-[1.35rem]"
        >
          Memories in this collection
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {members.length} {members.length === 1 ? 'memory' : 'memories'} grouped
          here.
        </p>

        {members.length === 0 ? (
          <EmptyState
            className="mt-5"
            icon={Layers3}
            title="Nothing here yet"
            description="Choose memories from the list below to add them to this collection."
          />
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {members.map((memory) => (
              <MemoryCard
                key={memory.id}
                memory={memory}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        )}
      </section>

      <Card className="mt-9 max-w-4xl overflow-hidden rounded-[1.75rem] border border-border/80 bg-card py-0 shadow-soft ring-0">
        <CardContent className="p-5 sm:p-7">
          <h2 className="text-xl font-semibold tracking-[-0.025em] text-foreground">
            Choose memories
          </h2>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
            Tick a memory to add it to this collection. Untick it to take it out.
          </p>

          {memories.length === 0 ? (
            <p className="mt-5 text-sm leading-6 text-muted-foreground">
              You don’t have any memories to add yet.{' '}
              <Link
                to="/add"
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                Add a memory first
              </Link>
              .
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border/70">
              {memories.map((memory) => {
                const isIncluded = collection.itemIds.includes(memory.id)
                const isBusy = busyMemoryId === memory.id

                return (
                  <li key={memory.id}>
                    <label className="flex min-h-14 cursor-pointer items-start gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-muted/60">
                      <input
                        type="checkbox"
                        checked={isIncluded}
                        disabled={isBusy}
                        onChange={(event) =>
                          void handleToggleMembership(
                            memory.id,
                            event.target.checked,
                          )
                        }
                        className="mt-1 size-4 shrink-0 accent-[var(--brand)]"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm leading-6 font-medium break-words text-foreground">
                          {memory.title}
                        </span>
                        <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                          {MEMORY_TYPE_META[memory.itemType].label}
                          {memory.category ? ` · ${memory.category}` : ''}
                        </span>
                      </span>
                      {isBusy ? (
                        <LoaderCircle
                          className="mt-1 size-4 shrink-0 animate-spin text-brand"
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                      ) : null}
                    </label>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  )
}
