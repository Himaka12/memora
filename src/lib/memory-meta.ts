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

export const MEMORY_TYPE_META: Record<MemoryType, MemoryTypeMeta> = {
  image: {
    label: 'Image',
    pluralLabel: 'Images',
    icon: ImageIcon,
    toneClassName: 'bg-[#eaf0fb] text-[#536da8]',
  },
  link: {
    label: 'Link',
    pluralLabel: 'Links',
    icon: Link2,
    toneClassName: 'bg-[#edf2fc] text-[#546b9d]',
  },
  note: {
    label: 'Note',
    pluralLabel: 'Notes',
    icon: StickyNote,
    toneClassName: 'bg-[#f6f1e8] text-[#8d7147]',
  },
  idea: {
    label: 'Idea',
    pluralLabel: 'Ideas',
    icon: Lightbulb,
    toneClassName: 'bg-[#f6f0df] text-[#94753a]',
  },
  movie: {
    label: 'Movie',
    pluralLabel: 'Movies',
    icon: Film,
    toneClassName: 'bg-[#f0ebfa] text-[#715f9c]',
  },
  tv_show: {
    label: 'TV show',
    pluralLabel: 'TV shows',
    icon: Tv,
    toneClassName: 'bg-[#edf0fa] text-[#5a6eac]',
  },
  music: {
    label: 'Music',
    pluralLabel: 'Music',
    icon: Music2,
    toneClassName: 'bg-[#e9f3f6] text-[#4a7b8a]',
  },
  product: {
    label: 'Product',
    pluralLabel: 'Products',
    icon: ShoppingBag,
    toneClassName: 'bg-[#ecf4ee] text-[#54765d]',
  },
  other: {
    label: 'Other',
    pluralLabel: 'Other',
    icon: Shapes,
    toneClassName: 'bg-[#f0f2f5] text-[#647083]',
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
    toneClassName: 'bg-[#ecf4ee] text-[#54765d]',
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
