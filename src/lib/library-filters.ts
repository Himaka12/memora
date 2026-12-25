import type { Memory, MemoryType, WorkflowState } from '@/types/memory'

export type MemoryFilters = {
  query: string
  itemType: MemoryType | 'all'
  category: string | null
  workflowState: WorkflowState | 'all'
}

export const EMPTY_MEMORY_FILTERS: MemoryFilters = {
  query: '',
  itemType: 'all',
  category: null,
  workflowState: 'all',
}

export function hasActiveMemoryFilters(filters: MemoryFilters): boolean {
  return (
    filters.query.trim().length > 0 ||
    filters.itemType !== 'all' ||
    filters.category !== null ||
    filters.workflowState !== 'all'
  )
}

export function filterMemories(
  memories: readonly Memory[],
  filters: MemoryFilters,
): Memory[] {
  const normalizedQuery = filters.query.trim().toLocaleLowerCase()

  return memories.filter((memory) => {
    if (filters.itemType !== 'all' && memory.itemType !== filters.itemType) {
      return false
    }

    if (filters.category !== null && memory.category !== filters.category) {
      return false
    }

    if (
      filters.workflowState !== 'all' &&
      memory.workflowState !== filters.workflowState
    ) {
      return false
    }

    if (!normalizedQuery) {
      return true
    }

    const searchableText = [
      memory.title,
      memory.description,
      memory.personalNotes,
      memory.category,
      ...memory.tags,
    ]
      .join(' ')
      .toLocaleLowerCase()

    return searchableText.includes(normalizedQuery)
  })
}

export function sortMemoriesNewestFirst(
  memories: readonly Memory[],
): Memory[] {
  return [...memories].sort(
    (first, second) =>
      Date.parse(second.createdAt) - Date.parse(first.createdAt),
  )
}

export function getMemoryCategories(memories: readonly Memory[]): string[] {
  return Array.from(
    new Set(
      memories
        .map((memory) => memory.category.trim())
        .filter((category) => category.length > 0),
    ),
  ).sort((first, second) => first.localeCompare(second))
}
