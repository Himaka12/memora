import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  addCoverRecord,
  addMemoryToCollectionRecord,
  createCollectionRecord,
  createMemoryRecord,
  deleteCollectionRecord,
  deleteMemoryRecord,
  fetchLibrarySnapshot,
  removeCoverRecord,
  removeMemoryFromCollectionRecord,
  replaceCoverRecord,
  retryAttachmentCleanupRecord,
  updateCollectionRecord,
  updateFavoriteRecord,
  updateMemoryRecord,
  updateWorkflowStateRecord,
  type LibrarySnapshot,
} from '@/lib/memory-repository'
import {
  MemoryContext,
  type MemoryContextValue,
  type MemorySaveResult,
} from '@/context/memory-context'
import { useAuth } from '@/hooks/useAuth'
import type { Collection, CollectionInput } from '@/types/collection'
import type { Memory, MemoryInput, WorkflowState } from '@/types/memory'

type MemoryProviderProps = {
  children: ReactNode
}

function getUnexpectedErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message
  }

  return 'Something went wrong. Please try again.'
}

function makeOptimisticMemory(
  memoryId: string,
  input: MemoryInput,
  imageUrl: string | null,
): Memory {
  return {
    id: memoryId,
    title: input.title.trim(),
    description: input.description.trim(),
    itemType: input.itemType,
    category: input.category.trim(),
    tags: input.tags
      .map((tag) => tag.trim())
      .filter((tag, index, tags) => {
        const firstIndex = tags.findIndex(
          (candidate) =>
            candidate.toLocaleLowerCase() === tag.toLocaleLowerCase(),
        )
        return Boolean(tag) && firstIndex === index
      }),
    personalNotes: input.personalNotes.trim(),
    sourceUrl: input.sourceUrl?.trim() || null,
    imageUrl,
    workflowState: input.workflowState,
    status: input.status?.trim() || null,
    rating: input.rating,
    isFavorite: false,
    createdAt: new Date().toISOString(),
  }
}

export function MemoryProvider({ children }: MemoryProviderProps) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const [memories, setMemories] = useState<Memory[]>([])
  const [collections, setCollections] = useState<Collection[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pendingCleanupCount, setPendingCleanupCount] = useState(0)

  const syncLibrary = useCallback(async (id: string): Promise<LibrarySnapshot> => {
    const snapshot = await fetchLibrarySnapshot(id)
    setMemories(snapshot.memories)
    setCollections(snapshot.collections)
    setPendingCleanupCount(snapshot.pendingCleanupCount)

    if (snapshot.coverWarning) {
      setError(snapshot.coverWarning)
    }

    return snapshot
  }, [])

  useEffect(() => {
    if (!userId) {
      return
    }

    let isActive = true

    fetchLibrarySnapshot(userId)
      .then((snapshot) => {
        if (!isActive) {
          return
        }

        setMemories(snapshot.memories)
        setCollections(snapshot.collections)
        setPendingCleanupCount(snapshot.pendingCleanupCount)

        if (snapshot.coverWarning) {
          setError(snapshot.coverWarning)
        }
      })
      .catch((loadError: unknown) => {
        if (isActive) {
          setError(getUnexpectedErrorMessage(loadError))
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false)
        }
      })

    return () => {
      isActive = false
    }
  }, [userId])

  const failOperation = useCallback((operationError: unknown): Error => {
    const message = getUnexpectedErrorMessage(operationError)
    setError(message)
    return operationError instanceof Error ? operationError : new Error(message)
  }, [])

  const refreshLibrary = useCallback(async () => {
    if (!userId) {
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      await syncLibrary(userId)
    } catch (operationError) {
      throw failOperation(operationError)
    } finally {
      setIsLoading(false)
    }
  }, [userId, syncLibrary, failOperation])

  const requireUserId = useCallback((): string => {
    if (!userId) {
      throw new Error('Please sign in again to continue.')
    }

    return userId
  }, [userId])

  const addMemory = useCallback(
    async (
      input: MemoryInput,
      coverFile: File | null = null,
    ): Promise<MemorySaveResult> => {
      setError(null)

      let id: string

      try {
        id = await createMemoryRecord(requireUserId(), input)
      } catch (operationError) {
        throw failOperation(operationError)
      }

      let warning: string | null = null

      if (coverFile) {
        try {
          await addCoverRecord(requireUserId(), id, coverFile)
        } catch (operationError) {
          warning = getUnexpectedErrorMessage(operationError)
        }
      }

      try {
        const snapshot = await syncLibrary(requireUserId())
        const savedMemory = snapshot.memories.find((memory) => memory.id === id)

        if (savedMemory) {
          return { memory: savedMemory, warning }
        }
      } catch (operationError) {
        warning =
          warning ??
          `${getUnexpectedErrorMessage(operationError)} Refresh the page to see the memory.`
      }

      const fallbackMemory = makeOptimisticMemory(id, input, null)
      setMemories((current) => [
        fallbackMemory,
        ...current.filter((memory) => memory.id !== id),
      ])

      return { memory: fallbackMemory, warning }
    },
    [requireUserId, syncLibrary, failOperation],
  )

  const updateMemory = useCallback(
    async (memoryId: string, input: MemoryInput) => {
      setError(null)

      try {
        await updateMemoryRecord(requireUserId(), memoryId, input)
        await syncLibrary(requireUserId())
      } catch (operationError) {
        throw failOperation(operationError)
      }
    },
    [requireUserId, syncLibrary, failOperation],
  )

  const deleteMemory = useCallback(
    async (memoryId: string) => {
      setError(null)

      try {
        await deleteMemoryRecord(requireUserId(), memoryId)
        setMemories((current) =>
          current.filter((memory) => memory.id !== memoryId),
        )
        setCollections((current) =>
          current.map((collection) => ({
            ...collection,
            itemIds: collection.itemIds.filter((itemId) => itemId !== memoryId),
          })),
        )
      } catch (operationError) {
        throw failOperation(operationError)
      }
    },
    [requireUserId, failOperation],
  )

  const toggleFavorite = useCallback(
    async (memoryId: string) => {
      const memory = memories.find((candidate) => candidate.id === memoryId)

      if (!memory) {
        return
      }

      setError(null)
      const nextValue = !memory.isFavorite

      try {
        await updateFavoriteRecord(requireUserId(), memoryId, nextValue)
        setMemories((current) =>
          current.map((candidate) =>
            candidate.id === memoryId
              ? { ...candidate, isFavorite: nextValue }
              : candidate,
          ),
        )
      } catch (operationError) {
        throw failOperation(operationError)
      }
    },
    [memories, requireUserId, failOperation],
  )

  const updateWorkflowState = useCallback(
    async (memoryId: string, workflowState: WorkflowState) => {
      setError(null)

      try {
        await updateWorkflowStateRecord(
          requireUserId(),
          memoryId,
          workflowState,
        )
        setMemories((current) =>
          current.map((memory) =>
            memory.id === memoryId ? { ...memory, workflowState } : memory,
          ),
        )
      } catch (operationError) {
        throw failOperation(operationError)
      }
    },
    [requireUserId, failOperation],
  )

  const addCover = useCallback(
    async (memoryId: string, file: File) => {
      setError(null)

      try {
        await addCoverRecord(requireUserId(), memoryId, file)
        await syncLibrary(requireUserId())
      } catch (operationError) {
        throw failOperation(operationError)
      }
    },
    [requireUserId, syncLibrary, failOperation],
  )

  const replaceCover = useCallback(
    async (memoryId: string, file: File) => {
      setError(null)

      try {
        await replaceCoverRecord(requireUserId(), memoryId, file)
        await syncLibrary(requireUserId())
      } catch (operationError) {
        throw failOperation(operationError)
      }
    },
    [requireUserId, syncLibrary, failOperation],
  )

  const removeCover = useCallback(
    async (memoryId: string) => {
      setError(null)

      try {
        await removeCoverRecord(requireUserId(), memoryId)
        await syncLibrary(requireUserId())
      } catch (operationError) {
        throw failOperation(operationError)
      }
    },
    [requireUserId, syncLibrary, failOperation],
  )

  const retryAttachmentCleanup = useCallback(async () => {
    setError(null)

    try {
      await retryAttachmentCleanupRecord(requireUserId())
      await syncLibrary(requireUserId())
    } catch (operationError) {
      throw failOperation(operationError)
    }
  }, [requireUserId, syncLibrary, failOperation])

  const createCollection = useCallback(
    async (input: CollectionInput): Promise<Collection> => {
      setError(null)

      try {
        const collection = await createCollectionRecord(
          requireUserId(),
          input,
        )
        setCollections((current) => [...current, collection])
        return collection
      } catch (operationError) {
        throw failOperation(operationError)
      }
    },
    [requireUserId, failOperation],
  )

  const updateCollection = useCallback(
    async (collectionId: string, input: CollectionInput) => {
      setError(null)

      try {
        await updateCollectionRecord(requireUserId(), collectionId, input)
        await syncLibrary(requireUserId())
      } catch (operationError) {
        throw failOperation(operationError)
      }
    },
    [requireUserId, syncLibrary, failOperation],
  )

  const deleteCollection = useCallback(
    async (collectionId: string) => {
      setError(null)

      try {
        await deleteCollectionRecord(requireUserId(), collectionId)
        setCollections((current) =>
          current.filter((collection) => collection.id !== collectionId),
        )
      } catch (operationError) {
        throw failOperation(operationError)
      }
    },
    [requireUserId, failOperation],
  )

  const addMemoryToCollection = useCallback(
    async (collectionId: string, memoryId: string) => {
      setError(null)
      const collection = collections.find(
        (candidate) => candidate.id === collectionId,
      )

      if (collection?.itemIds.includes(memoryId)) {
        return
      }

      try {
        await addMemoryToCollectionRecord(
          requireUserId(),
          collectionId,
          memoryId,
        )
        setCollections((current) =>
          current.map((candidate) =>
            candidate.id === collectionId
              ? {
                  ...candidate,
                  itemIds: candidate.itemIds.includes(memoryId)
                    ? candidate.itemIds
                    : [...candidate.itemIds, memoryId],
                }
              : candidate,
          ),
        )
      } catch (operationError) {
        throw failOperation(operationError)
      }
    },
    [collections, requireUserId, failOperation],
  )

  const removeMemoryFromCollection = useCallback(
    async (collectionId: string, memoryId: string) => {
      setError(null)

      try {
        await removeMemoryFromCollectionRecord(
          requireUserId(),
          collectionId,
          memoryId,
        )
        setCollections((current) =>
          current.map((candidate) =>
            candidate.id === collectionId
              ? {
                  ...candidate,
                  itemIds: candidate.itemIds.filter(
                    (itemId) => itemId !== memoryId,
                  ),
                }
              : candidate,
          ),
        )
      } catch (operationError) {
        throw failOperation(operationError)
      }
    },
    [requireUserId, failOperation],
  )

  const clearError = useCallback(() => setError(null), [])

  const value = useMemo<MemoryContextValue>(
    () => ({
      memories,
      collections,
      isLoading,
      error,
      pendingCleanupCount,
      clearError,
      refreshLibrary,
      addMemory,
      updateMemory,
      deleteMemory,
      toggleFavorite,
      updateWorkflowState,
      addCover,
      replaceCover,
      removeCover,
      retryAttachmentCleanup,
      createCollection,
      updateCollection,
      deleteCollection,
      addMemoryToCollection,
      removeMemoryFromCollection,
    }),
    [
      memories,
      collections,
      isLoading,
      error,
      pendingCleanupCount,
      clearError,
      refreshLibrary,
      addMemory,
      updateMemory,
      deleteMemory,
      toggleFavorite,
      updateWorkflowState,
      addCover,
      replaceCover,
      removeCover,
      retryAttachmentCleanup,
      createCollection,
      updateCollection,
      deleteCollection,
      addMemoryToCollection,
      removeMemoryFromCollection,
    ],
  )

  return (
    <MemoryContext.Provider value={value}>{children}</MemoryContext.Provider>
  )
}
