import {
  ChevronDown,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useId, useRef, useState } from 'react'
import {
  hasActiveMemoryFilters,
  type MemoryFilters,
} from '@/lib/library-filters'
import { MEMORY_TYPE_META, WORKFLOW_META } from '@/lib/memory-meta'
import { cn } from '@/lib/utils'
import {
  MEMORY_TYPES,
  WORKFLOW_STATES,
  type WorkflowState,
} from '@/types/memory'

type LibraryFiltersProps = {
  filters: MemoryFilters
  categories: readonly string[]
  onChange: (filters: MemoryFilters) => void
  onClear: () => void
}

type FilterPillProps = {
  label: string
  icon?: LucideIcon
  isActive: boolean
  onClick: () => void
}

const focusRingClassName =
  'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary'

function FilterPill({ label, icon: Icon, isActive, onClick }: FilterPillProps) {
  return (
    <button
      type="button"
      aria-pressed={isActive}
      onClick={onClick}
      className={cn(
        'inline-flex h-11 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 lg:h-9 lg:px-3',
        focusRingClassName,
        isActive
          ? 'border-brand/30 bg-accent text-foreground'
          : 'border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
      )}
    >
      {Icon ? (
        <Icon
          className={cn(
            'size-3.5 shrink-0',
            isActive ? 'text-brand' : 'text-muted-foreground',
          )}
          aria-hidden="true"
        />
      ) : null}
      {label}
    </button>
  )
}

export function LibraryFilters({
  filters,
  categories,
  onChange,
  onClear,
}: LibraryFiltersProps) {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const searchId = useId()
  const categoryId = useId()
  const filtersPanelId = useId()
  const activeAdvancedFilterCount =
    Number(filters.itemType !== 'all') +
    Number(filters.category !== null) +
    Number(filters.workflowState !== 'all')
  const hasActiveFilters = hasActiveMemoryFilters(filters)
  const workflowOptions: readonly (WorkflowState | 'all')[] = [
    'all',
    ...WORKFLOW_STATES,
  ]

  const updateFilters = (next: Partial<MemoryFilters>) => {
    onChange({ ...filters, ...next })
  }

  const clearSearch = () => {
    updateFilters({ query: '' })
    searchInputRef.current?.focus()
  }

  return (
    <section aria-label="Search and filter memories" className="mt-7 sm:mt-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative min-w-0 flex-1">
          <label htmlFor={searchId} className="sr-only">
            Search memories
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-[1.05rem] -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.9}
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            id={searchId}
            type="search"
            value={filters.query}
            onChange={(event) => updateFilters({ query: event.target.value })}
            placeholder="Search titles, tags and notes"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className={cn(
              'h-12 w-full rounded-2xl border border-border bg-card pr-12 pl-11 text-sm text-foreground shadow-[0_1px_2px_0_rgba(32,33,36,0.03)] transition-colors placeholder:text-muted-foreground focus:border-ring',
              focusRingClassName,
            )}
          />
          {filters.query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={clearSearch}
              className={cn(
                'absolute top-1/2 right-0.5 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                focusRingClassName,
              )}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <button
          type="button"
          aria-expanded={filtersOpen}
          aria-controls={filtersPanelId}
          onClick={() => setFiltersOpen((current) => !current)}
          className={cn(
            'inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted md:hidden',
            focusRingClassName,
          )}
        >
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          Filters
          {activeAdvancedFilterCount > 0 ? (
            <span className="inline-flex size-5 items-center justify-center rounded-full bg-accent text-[0.68rem] font-semibold text-primary">
              {activeAdvancedFilterCount}
            </span>
          ) : null}
        </button>
      </div>

      <div
        id={filtersPanelId}
        className={cn(
          'mt-4 space-y-3',
          filtersOpen ? 'block' : 'hidden md:block',
        )}
      >
        <div
          role="group"
          aria-label="Filter by memory type"
          className="flex flex-wrap gap-2"
        >
          <FilterPill
            label="All"
            isActive={filters.itemType === 'all'}
            onClick={() => updateFilters({ itemType: 'all' })}
          />
          {MEMORY_TYPES.map((itemType) => {
            const meta = MEMORY_TYPE_META[itemType]

            return (
              <FilterPill
                key={itemType}
                label={meta.pluralLabel}
                icon={meta.icon}
                isActive={filters.itemType === itemType}
                onClick={() => updateFilters({ itemType })}
              />
            )
          })}
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div
            role="group"
            aria-label="Filter by workflow state"
            className="inline-flex w-full rounded-2xl bg-muted p-1 lg:w-auto"
          >
            {workflowOptions.map((workflowState) => {
              const label =
                workflowState === 'all'
                  ? 'All'
                  : WORKFLOW_META[workflowState].label
              const isActive = filters.workflowState === workflowState

              return (
                <button
                  key={workflowState}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => updateFilters({ workflowState })}
                  className={cn(
                    'inline-flex h-11 flex-1 items-center justify-center rounded-xl px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 lg:h-9 lg:flex-none',
                    focusRingClassName,
                    isActive
                      ? 'bg-card text-foreground shadow-[0_1px_3px_rgba(32,33,36,0.08)]'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {label}
                </button>
              )
            })}
          </div>

          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center lg:justify-end">
            <div className="relative w-full sm:w-48">
              <label htmlFor={categoryId} className="sr-only">
                Filter by category
              </label>
              <select
                id={categoryId}
                value={filters.category ?? ''}
                onChange={(event) =>
                  updateFilters({
                    category:
                      event.target.value === '' ? null : event.target.value,
                  })
                }
                className={cn(
                  'h-11 w-full appearance-none rounded-xl border border-border bg-card pr-9 pl-3 text-sm text-foreground transition-colors focus:border-ring lg:h-9',
                  focusRingClassName,
                )}
              >
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </div>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={onClear}
                className={cn(
                  'inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:h-9',
                  focusRingClassName,
                )}
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                Clear filters
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
