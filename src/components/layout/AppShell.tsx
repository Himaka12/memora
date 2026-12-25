import { useEffect, useRef } from 'react'
import {
  NavLink,
  Outlet,
  ScrollRestoration,
  useLocation,
  useMatch,
} from 'react-router'
import { AccountControl } from '@/components/auth/AccountControl'
import { AddMemoryFab } from '@/components/layout/AddMemoryFab'
import { BrandLogo } from '@/components/layout/BrandLogo'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { MemoryDataNotice } from '@/components/memories/MemoryDataNotice'
import { ScreenshotDropZone } from '@/components/memories/ScreenshotDropZone'
import {
  addMemoryPath,
  collectionsNavigation,
  dashboardNavigation,
  libraryNavigation,
  primaryNavigation,
  type NavigationItem,
} from '@/lib/navigation'
import { cn } from '@/lib/utils'

const focusRingClass =
  'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary'

function DesktopNavLink({ item }: { item: NavigationItem }) {
  const Icon = item.icon

  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        cn(
          'group flex h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors duration-200',
          focusRingClass,
          isActive
            ? 'font-semibold text-nav-active'
            : 'font-medium text-foreground hover:text-nav-active',
        )
      }
    >
      <Icon
        className="size-[1.15rem] shrink-0 transition-colors duration-200"
        strokeWidth={1.8}
        aria-hidden="true"
      />
      <span>{item.label}</span>
    </NavLink>
  )
}

function MobileNavLink({ item }: { item: NavigationItem }) {
  const Icon = item.icon

  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        cn(
          'flex h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-2xl px-1.5 text-xs whitespace-nowrap transition-colors duration-200',
          focusRingClass,
          isActive
            ? 'font-semibold text-nav-active'
            : 'font-medium text-foreground hover:text-nav-active',
        )
      }
    >
      <Icon className="size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
      <span>{item.mobileLabel ?? item.label}</span>
    </NavLink>
  )
}

export function AppShell() {
  const location = useLocation()
  const isAddActive = useMatch(addMemoryPath) !== null
  const mainRef = useRef<HTMLElement>(null)
  const previousPathname = useRef(location.pathname)

  useEffect(() => {
    const pathnameChanged = previousPathname.current !== location.pathname
    previousPathname.current = location.pathname

    if (pathnameChanged) {
      mainRef.current?.focus({ preventScroll: true })
    }
  }, [location.pathname])

  return (
    <div className="min-h-dvh overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-xl focus:bg-foreground focus:px-4 focus:py-3 focus:text-sm focus:font-medium focus:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        Skip to main content
      </a>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[var(--sidebar-width)] flex-col border-r border-border/80 bg-card/80 px-5 py-6 backdrop-blur-xl lg:flex">
        <div className="px-3">
          <BrandLogo />
        </div>

        <nav aria-label="Primary" className="mt-7">
          <p className="px-3 pb-2 text-[0.68rem] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
            Browse
          </p>
          <div className="space-y-1">
            {primaryNavigation.map((item) => (
              <DesktopNavLink key={item.to} item={item} />
            ))}
          </div>
        </nav>

        <div className="mt-auto space-y-3">
          <AccountControl />
          <p className="px-3 text-xs leading-5 text-muted-foreground">
            A quiet place for the things worth remembering.
          </p>
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/70 bg-background/90 px-5 backdrop-blur-xl lg:hidden">
        <BrandLogo />
        <div className="flex items-center gap-1">
          <span className="hidden text-xs text-muted-foreground min-[480px]:block">
            Your personal life library
          </span>
          <ThemeToggle compact />
          <AccountControl variant="header" />
        </div>
      </header>

      <main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        className="min-w-0 outline-none lg:pl-[var(--sidebar-width)]"
      >
        <div className="mx-auto w-full max-w-[var(--content-max-width)] px-5 pt-6 pb-40 sm:px-8 sm:pt-10 lg:px-12 lg:pt-[4.5rem] lg:pb-28 xl:px-16">
          <MemoryDataNotice />
          <Outlet />
        </div>
      </main>

      <ScrollRestoration />

      {!isAddActive && <AddMemoryFab key={location.pathname} />}

      <div className="pointer-events-none fixed top-4 right-4 z-30 hidden lg:block">
        <div className="group pointer-events-auto -m-2 p-2">
          <ThemeToggle
            compact
            className="opacity-70 duration-200 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100"
          />
        </div>
      </div>

      <ScreenshotDropZone />

      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-50 px-3 lg:hidden">
        <nav
          aria-label="Primary"
          className="pointer-events-auto mx-auto flex max-w-md items-center gap-1 rounded-[1.35rem] border border-border/80 bg-card/95 p-1.5 shadow-float backdrop-blur-xl"
        >
          <MobileNavLink item={dashboardNavigation} />
          <MobileNavLink item={libraryNavigation} />
          <MobileNavLink item={collectionsNavigation} />
        </nav>
      </div>
    </div>
  )
}
