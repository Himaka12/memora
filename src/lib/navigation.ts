import {
  Layers3,
  LayoutDashboard,
  LibraryBig,
  type LucideIcon,
} from 'lucide-react'

export type NavigationItem = {
  label: string
  mobileLabel?: string
  to: string
  icon: LucideIcon
  end?: boolean
}

export type CreatedMemoryLocationState = {
  createdMemoryId: string
  createdMemoryWarning?: string | null
}

export const dashboardNavigation: NavigationItem = {
  label: 'Dashboard',
  mobileLabel: 'Home',
  to: '/',
  icon: LayoutDashboard,
  end: true,
}

export const libraryNavigation: NavigationItem = {
  label: 'Library',
  to: '/library',
  icon: LibraryBig,
  end: true,
}

export const collectionsNavigation: NavigationItem = {
  label: 'Collections',
  to: '/collections',
  icon: Layers3,
}

export const primaryNavigation: readonly NavigationItem[] = [
  dashboardNavigation,
  libraryNavigation,
  collectionsNavigation,
]

export const addMemoryPath = '/add'

export function memoryDetailsPath(memoryId: string): string {
  return `/memories/${encodeURIComponent(memoryId)}`
}

export function collectionDetailsPath(collectionId: string): string {
  return `/collections/${encodeURIComponent(collectionId)}`
}
