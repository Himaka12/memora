import { FolderPlus, Layers3, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { CollectionForm } from '@/components/collections/CollectionForm'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageIntro } from '@/components/shared/PageIntro'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useMemories } from '@/hooks/useMemories'
import { usePageTitle } from '@/hooks/usePageTitle'
import { collectionDetailsPath } from '@/lib/navigation'

const actionButtonClassName =
  'h-11 gap-2 rounded-xl px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring'

export function CollectionsPage() {
  usePageTitle('Collections')

  const { collections, isLoading, createCollection } = useMemories()
  const navigate = useNavigate()
  const [showCreate, setShowCreate] = useState(false)

  const handleCreate = async (input: { name: string; description: string }) => {
    const collection = await createCollection(input)
    setShowCreate(false)
    navigate(collectionDetailsPath(collection.id))
  }

  return (
    <>
      <PageIntro
        title="Collections"
        description="A simple way to keep related memories together."
      />

      <div className="mt-5 flex justify-end">
        {!isLoading && collections.length > 0 && !showCreate ? (
          <Button
            type="button"
            onClick={() => setShowCreate(true)}
            className={actionButtonClassName}
          >
            <FolderPlus className="size-4" aria-hidden="true" />
            New collection
          </Button>
        ) : null}
      </div>

      {showCreate ? (
        <Card className="mt-3 max-w-2xl overflow-hidden rounded-[1.75rem] border border-border/80 bg-card py-0 shadow-soft ring-0 sm:mt-5">
          <CardContent className="p-5 sm:p-8">
            <h2 className="text-xl font-semibold tracking-[-0.025em] text-foreground">
              New collection
            </h2>
            <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
              Give this group a name. You can add memories right after.
            </p>
            <div className="mt-5">
              <CollectionForm
                submitLabel="Create collection"
                onSubmit={handleCreate}
                onCancel={() => setShowCreate(false)}
              />
            </div>
          </CardContent>
        </Card>
      ) : null}

      {isLoading ? (
        <div
          role="status"
          className="mt-8 flex min-h-40 items-center justify-center gap-3 rounded-[1.75rem] border border-border/80 bg-card px-5 text-muted-foreground shadow-soft"
        >
          <LoaderCircle
            className="size-5 animate-spin text-brand"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <span className="text-sm">Opening your collections…</span>
        </div>
      ) : collections.length === 0 && !showCreate ? (
        <EmptyState
          className="mt-5"
          icon={Layers3}
          title="Your collections will live here"
          description="Create a collection to gather related films, songs, and ideas into groups that make sense to you."
        >
          <Button
            type="button"
            onClick={() => setShowCreate(true)}
            className={actionButtonClassName}
          >
            <FolderPlus className="size-4" aria-hidden="true" />
            Create a collection
          </Button>
        </EmptyState>
      ) : collections.length > 0 ? (
        <div className="mt-3 grid gap-5 sm:mt-5 sm:grid-cols-2 xl:grid-cols-3">
          {collections.map((collection) => {
            const memoryCount = collection.itemIds.length

            return (
              <Link
                key={collection.id}
                to={collectionDetailsPath(collection.id)}
                className="group block rounded-[1.4rem] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-solid focus-visible:outline-primary"
              >
                <Card className="h-full rounded-[1.4rem] border border-border/80 bg-card py-0 shadow-[0_1px_2px_0_rgba(32,33,36,0.02)] transition-transform duration-200 ring-0 group-hover:-translate-y-0.5 group-hover:shadow-float">
                  <CardContent className="flex h-full flex-col p-5">
                    <span
                      className="flex size-10 items-center justify-center rounded-xl bg-accent text-brand"
                      aria-hidden="true"
                    >
                      <Layers3 className="size-[1.1rem]" strokeWidth={1.8} />
                    </span>
                    <h2 className="mt-4 text-[1.35rem] leading-snug font-semibold tracking-[-0.03em] break-words text-foreground">
                      {collection.name}
                    </h2>
                    {collection.description ? (
                      <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
                        {collection.description}
                      </p>
                    ) : (
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        No description yet.
                      </p>
                    )}
                    <p className="mt-auto pt-6 text-xs leading-5 font-medium text-muted-foreground">
                      {memoryCount} {memoryCount === 1 ? 'memory' : 'memories'}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      ) : null}
    </>
  )
}
