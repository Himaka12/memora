import { createContext } from 'react'
import type { Collection, CollectionInput } from '@/types/collection'
import type {
  Memory,
  MemoryInput,
  WorkflowState,
} from '@/types/memory'

export type MemorySaveResult = {
  memory: Memory
  warning: string | null
}

export type MemoryContextValue = {
  memories: Memory[]
  collections: Collection[]
  isLoading: boolean
  error: string | null
  pendingCleanupCount: number
  clearError: () => void
  refreshLibrary: () => Promise<void>
  addMemory: (
    input: MemoryInput,
    coverFile?: File | null,
  ) => Promise<MemorySaveResult>
  updateMemory: (memoryId: string, input: MemoryInput) => Promise<void>
  deleteMemory: (memoryId: string) => Promise<void>
  toggleFavorite: (memoryId: string) => Promise<void>
  updateWorkflowState: (
    memoryId: string,
    workflowState: WorkflowState,
  ) => Promise<void>
  addCover: (memoryId: string, file: File) => Promise<void>
  replaceCover: (memoryId: string, file: File) => Promise<void>
  removeCover: (memoryId: string) => Promise<void>
  retryAttachmentCleanup: () => Promise<void>
  createCollection: (input: CollectionInput) => Promise<Collection>
  updateCollection: (
    collectionId: string,
    input: CollectionInput,
  ) => Promise<void>
  deleteCollection: (collectionId: string) => Promise<void>
  addMemoryToCollection: (
    collectionId: string,
    memoryId: string,
  ) => Promise<void>
  removeMemoryFromCollection: (
    collectionId: string,
    memoryId: string,
  ) => Promise<void>
}

export const MemoryContext = createContext<MemoryContextValue | null>(null)
