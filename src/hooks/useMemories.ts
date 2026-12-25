import { useContext } from 'react'
import { MemoryContext } from '@/context/memory-context'

export function useMemories() {
  const context = useContext(MemoryContext)

  if (context === null) {
    throw new Error('useMemories must be used inside a MemoryProvider')
  }

  return context
}
