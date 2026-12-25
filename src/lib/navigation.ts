import { Layers3, LibraryBig, type LucideIcon } from 'lucide-react'

export type NavigationItem = {
  label: string
  to: string
  icon: LucideIcon
  end?: boolean
}

export type CreatedMemoryLocationState = {
  createdMemoryId: string
}

export const libraryNavigation: NavigationItem = {
  label: 'Library',
  to: '/',
  icon: LibraryBig,
  end: true,
}

export const collectionsNavigation: NavigationItem = {
  label: 'Collections',
  to: '/collections',
  icon: Layers3,
}

export const primaryNavigation: readonly NavigationItem[] = [
  libraryNavigation,
  collectionsNavigation,
]

export const addMemoryPath = '/add'
