export const MEMORY_TYPES = [
  'image',
  'link',
  'note',
  'idea',
  'movie',
  'tv_show',
  'music',
  'product',
  'other',
] as const

export type MemoryType = (typeof MEMORY_TYPES)[number]

export const WORKFLOW_STATES = ['inbox', 'organized', 'archived'] as const

export type WorkflowState = (typeof WORKFLOW_STATES)[number]

export function isMemoryType(value: string): value is MemoryType {
  return (MEMORY_TYPES as readonly string[]).includes(value)
}

export function isWorkflowState(value: string): value is WorkflowState {
  return (WORKFLOW_STATES as readonly string[]).includes(value)
}

export type Memory = {
  id: string
  title: string
  description: string
  itemType: MemoryType
  category: string
  tags: string[]
  personalNotes: string
  sourceUrl: string | null
  imageUrl: string | null
  workflowState: WorkflowState
  status: string | null
  rating: number | null
  isFavorite: boolean
  createdAt: string
}

export type MemoryInput = Pick<
  Memory,
  | 'title'
  | 'description'
  | 'itemType'
  | 'category'
  | 'tags'
  | 'personalNotes'
  | 'sourceUrl'
  | 'workflowState'
  | 'status'
  | 'rating'
>
