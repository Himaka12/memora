import { createContext } from 'react'
import type { Memory, NewMemoryInput } from '@/types/memory'

export type MemoryContextValue = {
  memories: Memory[]
  addMemory: (input: NewMemoryInput) => Memory
  toggleFavorite: (memoryId: string) => void
}

export const MemoryContext = createContext<MemoryContextValue | null>(null)
