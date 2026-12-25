import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { MemoryContext, type MemoryContextValue } from '@/context/memory-context'
import { sampleMemories } from '@/data/sample-memories'
import type { Memory, NewMemoryInput } from '@/types/memory'

type MemoryProviderProps = {
  children: ReactNode
}

function createMemoryId(): string {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `memory-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function cloneSampleMemories(): Memory[] {
  return sampleMemories.map((memory) => ({
    ...memory,
    tags: [...memory.tags],
  }))
}

export function MemoryProvider({ children }: MemoryProviderProps) {
  const [memories, setMemories] = useState<Memory[]>(cloneSampleMemories)

  const addMemory = useCallback((input: NewMemoryInput): Memory => {
    const memory: Memory = {
      ...input,
      id: createMemoryId(),
      isFavorite: false,
      rating: null,
      status: null,
      createdAt: new Date().toISOString(),
    }

    setMemories((current) => [memory, ...current])
    return memory
  }, [])

  const toggleFavorite = useCallback((memoryId: string) => {
    setMemories((current) =>
      current.map((memory) =>
        memory.id === memoryId
          ? { ...memory, isFavorite: !memory.isFavorite }
          : memory,
      ),
    )
  }, [])

  const value = useMemo<MemoryContextValue>(
    () => ({ memories, addMemory, toggleFavorite }),
    [memories, addMemory, toggleFavorite],
  )

  return (
    <MemoryContext.Provider value={value}>{children}</MemoryContext.Provider>
  )
}
