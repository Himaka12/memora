import { Plus } from 'lucide-react'
import { useEffect, useRef } from 'react'
import {
  Link,
  NavLink,
  Outlet,
  ScrollRestoration,
  useLocation,
  useMatch,
} from 'react-router'
import { BrandLogo } from '@/components/layout/BrandLogo'
import { Button } from '@/components/ui/button'
import {
  addMemoryPath,
  collectionsNavigation,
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
          'group flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-200',
          focusRingClass,
          isActive
            ? 'bg-accent text-foreground'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn(
              'size-[1.15rem] shrink-0 transition-colors duration-200',
              isActive
                ? 'text-brand'
                : 'text-muted-foreground group-hover:text-foreground',
            )}
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <span>{item.label}</span>
        </>
      )}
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
          'flex h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-2xl px-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-200',
          focusRingClass,
          isActive
            ? 'bg-accent text-foreground'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            className={cn('size-4 shrink-0', isActive ? 'text-brand' : '')}
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <span>{item.label}</span>
        </>
      )}
    </NavLink>
  )
}

function AddMobileNavLink() {
  return (
    <NavLink
      to={addMemoryPath}
      className={({ isActive }) =>
        cn(
          'flex h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-primary px-1.5 text-xs font-medium whitespace-nowrap text-primary-foreground transition-colors duration-200 hover:bg-primary/90',
          focusRingClass,
          isActive && 'ring-2 ring-brand/25',
        )
      }
    >
      <Plus className="size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
      <span>Add</span>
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

        <Button
          asChild
          aria-current={isAddActive ? 'page' : undefined}
          className={cn(
            'mt-8 h-11 w-full justify-start gap-2.5 rounded-xl px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring',
            isAddActive && 'ring-2 ring-brand/25',
          )}
        >
          <Link to={addMemoryPath}>
            <Plus className="size-4" aria-hidden="true" />
            Add memory
          </Link>
        </Button>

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

        <p className="mt-auto px-3 text-xs leading-5 text-muted-foreground">
          A quiet place for the things worth remembering.
        </p>
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/70 bg-background/90 px-5 backdrop-blur-xl lg:hidden">
        <BrandLogo />
        <span className="hidden text-xs text-muted-foreground min-[390px]:block">
          Your personal life library
        </span>
      </header>

      <main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        className="min-w-0 outline-none lg:pl-[var(--sidebar-width)]"
      >
        <div className="mx-auto w-full max-w-[var(--content-max-width)] px-5 pt-6 pb-28 sm:px-8 sm:pt-10 lg:px-12 lg:pt-12 lg:pb-16 xl:px-16">
          <Outlet />
        </div>
      </main>

      <ScrollRestoration />

      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-50 px-3 lg:hidden">
        <nav
          aria-label="Primary"
          className="pointer-events-auto mx-auto flex max-w-md items-center gap-1 rounded-[1.35rem] border border-border/80 bg-card/95 p-1.5 shadow-float backdrop-blur-xl"
        >
          <MobileNavLink item={libraryNavigation} />
          <AddMobileNavLink />
          <MobileNavLink item={collectionsNavigation} />
        </nav>
      </div>
    </div>
  )
}
