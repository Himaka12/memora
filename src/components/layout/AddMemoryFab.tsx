import { Plus } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { MEMORY_TYPE_META } from '@/lib/memory-meta'
import { addMemoryPath } from '@/lib/navigation'
import { cn } from '@/lib/utils'
import { MEMORY_TYPES, type MemoryType } from '@/types/memory'

const quickMemoryTypes = [...MEMORY_TYPES].reverse()

function getMemoryTypePath(memoryType: MemoryType): string {
  return `${addMemoryPath}?type=${memoryType}`
}

export function AddMemoryFab() {
  const [isOpen, setIsOpen] = useState(false)
  const menuId = useId()
  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return
      }

      setIsOpen(false)
      buttonRef.current?.focus()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  return (
    <div
      ref={containerRef}
      className="fixed right-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 flex flex-col items-end lg:right-8 lg:bottom-8"
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={isOpen ? 'Close add memory categories' : 'Add memory'}
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((open) => !open)}
        className={cn(
          'inline-flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_18px_38px_-14px_rgba(198,95,11,0.55)] ring-1 ring-primary-foreground/15 transition-[transform,background-color] duration-200 ease-out will-change-transform hover:scale-[1.03] hover:bg-primary/90 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100 lg:size-14',
        )}
      >
        <Plus
          className={cn(
            'size-6 will-change-transform transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            isOpen && 'rotate-45',
          )}
          strokeWidth={2.2}
          aria-hidden="true"
        />
      </button>

      <div
        id={menuId}
        role="group"
        aria-label="Choose a memory type"
        aria-hidden={!isOpen}
        className={cn(
          'no-scrollbar absolute right-0 bottom-[calc(100%+0.75rem)] z-50 flex max-h-[calc(100dvh-12rem)] w-max max-w-[calc(100vw-2rem)] flex-col items-end gap-1.5 overflow-y-auto overscroll-contain pr-1 pb-1 sm:gap-2',
          isOpen ? 'pointer-events-auto' : 'pointer-events-none',
        )}
      >
        {quickMemoryTypes.map((memoryType, index) => {
          const meta = MEMORY_TYPE_META[memoryType]
          const Icon = meta.icon

          return (
            <Link
              key={memoryType}
              to={getMemoryTypePath(memoryType)}
              tabIndex={isOpen ? 0 : -1}
              onClick={() => setIsOpen(false)}
              style={{
                transitionDelay: isOpen
                  ? `${(quickMemoryTypes.length - 1 - index) * 28}ms, ${(quickMemoryTypes.length - 1 - index) * 28}ms, 0ms, 0ms`
                  : '0ms, 0ms, 0ms, 0ms',
              }}
              className={cn(
                'inline-flex h-9 shrink-0 origin-bottom-right items-center gap-2 whitespace-nowrap rounded-full border border-border/80 bg-card px-3 pr-4 text-xs font-semibold text-foreground shadow-[0_10px_28px_-12px_rgba(0,0,0,0.35)] transition-[transform,opacity,background-color,border-color] duration-[380ms] ease-[cubic-bezier(0.34,1.3,0.64,1)] will-change-[transform,opacity] hover:border-brand/40 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary motion-reduce:transition-none sm:h-10 sm:gap-2.5 sm:px-3.5 sm:text-sm',
                isOpen
                  ? 'translate-y-0 scale-100 opacity-100'
                  : 'translate-y-2 scale-[0.82] opacity-0',
              )}
            >
              <span
                className="flex size-7 items-center justify-center rounded-full bg-accent text-brand"
                aria-hidden="true"
              >
                <Icon className="size-3.5" strokeWidth={1.9} />
              </span>
              <span>{meta.label}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
