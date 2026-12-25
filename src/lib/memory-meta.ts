import {
  Archive,
  CircleCheckBig,
  Film,
  Image as ImageIcon,
  Inbox,
  Lightbulb,
  Link2,
  Music2,
  ShoppingBag,
  Shapes,
  StickyNote,
  Tv,
  type LucideIcon,
} from 'lucide-react'
import type { MemoryType, WorkflowState } from '@/types/memory'

type MemoryTypeMeta = {
  label: string
  pluralLabel: string
  icon: LucideIcon
  toneClassName: string
}

const WARM_TONE_CLASS =
  'bg-[#f7ecd1] text-[#88631a] dark:bg-[#2b2314] dark:text-[#e0bf73]'

export const MEMORY_TYPE_META: Record<MemoryType, MemoryTypeMeta> = {
  image: {
    label: 'Image',
    pluralLabel: 'Images',
    icon: ImageIcon,
    toneClassName: WARM_TONE_CLASS,
  },
  link: {
    label: 'Link',
    pluralLabel: 'Links',
    icon: Link2,
    toneClassName: WARM_TONE_CLASS,
  },
  note: {
    label: 'Note',
    pluralLabel: 'Notes',
    icon: StickyNote,
    toneClassName: WARM_TONE_CLASS,
  },
  idea: {
    label: 'Idea',
    pluralLabel: 'Ideas',
    icon: Lightbulb,
    toneClassName: WARM_TONE_CLASS,
  },
  movie: {
    label: 'Movie',
    pluralLabel: 'Movies',
    icon: Film,
    toneClassName: WARM_TONE_CLASS,
  },
  tv_show: {
    label: 'TV show',
    pluralLabel: 'TV shows',
    icon: Tv,
    toneClassName: WARM_TONE_CLASS,
  },
  music: {
    label: 'Music',
    pluralLabel: 'Music',
    icon: Music2,
    toneClassName: WARM_TONE_CLASS,
  },
  product: {
    label: 'Product',
    pluralLabel: 'Products',
    icon: ShoppingBag,
    toneClassName: WARM_TONE_CLASS,
  },
  other: {
    label: 'Other',
    pluralLabel: 'Other',
    icon: Shapes,
    toneClassName: WARM_TONE_CLASS,
  },
}

type WorkflowMeta = {
  label: string
  description: string
  icon: LucideIcon
  toneClassName: string
}

export const WORKFLOW_META: Record<WorkflowState, WorkflowMeta> = {
  inbox: {
    label: 'Inbox',
    description: 'Fresh finds and quick thoughts, waiting for a second look.',
    icon: Inbox,
    toneClassName: 'bg-accent text-brand',
  },
  organized: {
    label: 'Organized',
    description: 'Sorted and ready when you need them.',
    icon: CircleCheckBig,
    toneClassName: WARM_TONE_CLASS,
  },
  archived: {
    label: 'Archived',
    description: 'Kept for reference, out of the main flow.',
    icon: Archive,
    toneClassName: 'bg-muted text-muted-foreground',
  },
}

export function formatMemoryStatus(status: string): string {
  const words = status.split('_').filter(Boolean)

  return words
    .map((word, index) =>
      index === 0
        ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        : word.toLowerCase(),
    )
    .join(' ')
}
