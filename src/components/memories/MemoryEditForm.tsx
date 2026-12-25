import { ChevronDown, LoaderCircle } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { useMemories } from '@/hooks/useMemories'
import { getMemoryCategories } from '@/lib/library-filters'
import { MEMORY_TYPE_META, WORKFLOW_META } from '@/lib/memory-meta'
import { cn } from '@/lib/utils'
import {
  MEMORY_TYPES,
  WORKFLOW_STATES,
  isMemoryType,
  isWorkflowState,
  type Memory,
  type MemoryInput,
  type MemoryType,
  type WorkflowState,
} from '@/types/memory'

type EditFormState = {
  title: string
  description: string
  itemType: MemoryType
  category: string
  tags: string
  sourceUrl: string
  workflowState: WorkflowState
  status: string
  rating: string
  personalNotes: string
}

type EditFormErrors = {
  title?: string
  sourceUrl?: string
  category?: string
  tags?: string
  status?: string
  rating?: string
}

type MemoryEditFormProps = {
  memory: Memory
  onSaved: () => void
  onCancel: () => void
}

const fieldClassName =
  'w-full rounded-xl border border-border bg-card px-3.5 text-sm text-foreground shadow-[0_1px_2px_0_rgba(32,33,36,0.02)] outline-none transition-colors placeholder:text-muted-foreground focus:border-ring aria-invalid:border-destructive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary'

const errorClassName = 'mt-1.5 text-xs leading-5 font-medium text-destructive'
const labelClassName = 'text-sm font-medium text-foreground'
const helpClassName = 'mt-1.5 text-xs leading-5 text-muted-foreground'

function getInitialState(memory: Memory): EditFormState {
  return {
    title: memory.title,
    description: memory.description,
    itemType: memory.itemType,
    category: memory.category,
    tags: memory.tags.join(', '),
    sourceUrl: memory.sourceUrl ?? '',
    workflowState: memory.workflowState,
    status: memory.status ?? '',
    rating: memory.rating === null ? '' : String(memory.rating),
    personalNotes: memory.personalNotes,
  }
}

function parseTags(value: string): string[] {
  const uniqueTags = new Map<string, string>()

  for (const rawTag of value.split(',')) {
    const tag = rawTag.trim()

    if (tag) {
      uniqueTags.set(tag.toLocaleLowerCase(), tag)
    }
  }

  return Array.from(uniqueTags.values())
}

function isWebUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function validate(form: EditFormState): EditFormErrors {
  const errors: EditFormErrors = {}
  const title = form.title.trim()
  const category = form.category.trim()
  const sourceUrl = form.sourceUrl.trim()
  const status = form.status.trim()
  const tags = parseTags(form.tags)
  const ratingText = form.rating.trim()

  if (!title) {
    errors.title = 'Add a title so this memory is easy to find.'
  } else if (title.length > 120) {
    errors.title = 'Keep the title to 120 characters or fewer.'
  }

  if (category.length > 40) {
    errors.category = 'Keep the category to 40 characters or fewer.'
  }

  if (sourceUrl && !isWebUrl(sourceUrl)) {
    errors.sourceUrl =
      'Enter a complete web address starting with http:// or https://.'
  }

  if (tags.some((tag) => tag.length > 40)) {
    errors.tags = 'Each tag must be 40 characters or fewer.'
  }

  if (status.length > 40) {
    errors.status = 'Keep the status to 40 characters or fewer.'
  }

  if (ratingText) {
    const rating = Number(ratingText)

    if (!Number.isFinite(rating) || rating < 0 || rating > 10) {
      errors.rating = 'Use a rating between 0 and 10.'
    }
  }

  return errors
}

export function MemoryEditForm({
  memory,
  onSaved,
  onCancel,
}: MemoryEditFormProps) {
  const { memories, updateMemory } = useMemories()
  const [form, setForm] = useState<EditFormState>(() =>
    getInitialState(memory),
  )
  const [errors, setErrors] = useState<EditFormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const categories = useMemo(() => getMemoryCategories(memories), [memories])

  const updateField = <K extends keyof EditFormState>(
    field: K,
    value: EditFormState[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors({})
    setFormError(null)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSaving) {
      return
    }

    const nextErrors = validate(form)
    setErrors(nextErrors)
    setFormError(null)

    if (Object.keys(nextErrors).length > 0) {
      const firstField = nextErrors.title
        ? 'edit-title'
        : nextErrors.sourceUrl
          ? 'edit-source-url'
          : nextErrors.category
            ? 'edit-category'
            : nextErrors.tags
              ? 'edit-tags'
              : nextErrors.status
                ? 'edit-status'
                : 'edit-rating'
      document.getElementById(firstField)?.focus()
      return
    }

    const ratingValue = form.rating.trim()
    const input: MemoryInput = {
      title: form.title.trim(),
      description: form.description.trim(),
      itemType: form.itemType,
      category: form.category.trim(),
      tags: parseTags(form.tags),
      personalNotes: form.personalNotes.trim(),
      sourceUrl: form.sourceUrl.trim() || null,
      workflowState: form.workflowState,
      status: form.status.trim() || null,
      rating: ratingValue ? Number(ratingValue) : null,
    }

    setIsSaving(true)

    try {
      await updateMemory(memory.id, input)
      onSaved()
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'We couldn’t update this memory. Please try again.',
      )
      setIsSaving(false)
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-label="Edit memory"
      aria-busy={isSaving}
      className="space-y-6"
    >
      {formError ? (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-sm leading-6 text-destructive"
        >
          {formError}
        </div>
      ) : null}

      <div>
        <label htmlFor="edit-title" className={labelClassName}>
          Title
        </label>
        <input
          id="edit-title"
          type="text"
          value={form.title}
          onChange={(event) => updateField('title', event.target.value)}
          maxLength={120}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'edit-title-error' : undefined}
          className={cn(fieldClassName, 'mt-2 h-11')}
        />
        {errors.title ? (
          <p id="edit-title-error" role="alert" className={errorClassName}>
            {errors.title}
          </p>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <div>
          <label htmlFor="edit-description" className={labelClassName}>
            Description
          </label>
          <textarea
            id="edit-description"
            value={form.description}
            onChange={(event) =>
              updateField('description', event.target.value)
            }
            rows={4}
            className={cn(
              fieldClassName,
              'mt-2 min-h-28 resize-y py-3 leading-6',
            )}
          />
        </div>

        <div>
          <label htmlFor="edit-type" className={labelClassName}>
            Memory type
          </label>
          <div className="relative mt-2">
            <select
              id="edit-type"
              value={form.itemType}
              onChange={(event) => {
                if (isMemoryType(event.target.value)) {
                  updateField('itemType', event.target.value)
                }
              }}
              className={cn(
                fieldClassName,
                'h-11 appearance-none pr-10',
              )}
            >
              {MEMORY_TYPES.map((itemType) => (
                <option key={itemType} value={itemType}>
                  {MEMORY_TYPE_META[itemType].label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="edit-category" className={labelClassName}>
            Category
          </label>
          <input
            id="edit-category"
            type="text"
            value={form.category}
            onChange={(event) => updateField('category', event.target.value)}
            maxLength={40}
            list="edit-category-options"
            aria-invalid={Boolean(errors.category)}
            aria-describedby={
              errors.category ? 'edit-category-error' : undefined
            }
            className={cn(fieldClassName, 'mt-2 h-11')}
          />
          <datalist id="edit-category-options">
            {categories.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
          {errors.category ? (
            <p
              id="edit-category-error"
              role="alert"
              className={errorClassName}
            >
              {errors.category}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="edit-tags" className={labelClassName}>
            Tags
          </label>
          <input
            id="edit-tags"
            type="text"
            value={form.tags}
            onChange={(event) => updateField('tags', event.target.value)}
            placeholder="weekend, to try, cosy"
            aria-invalid={Boolean(errors.tags)}
            aria-describedby={
              errors.tags
                ? 'edit-tags-help edit-tags-error'
                : 'edit-tags-help'
            }
            className={cn(fieldClassName, 'mt-2 h-11')}
          />
          <p id="edit-tags-help" className={helpClassName}>
            Separate tags with commas.
          </p>
          {errors.tags ? (
            <p id="edit-tags-error" role="alert" className={errorClassName}>
              {errors.tags}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <div>
          <label htmlFor="edit-source-url" className={labelClassName}>
            Source URL
          </label>
          <input
            id="edit-source-url"
            type="url"
            value={form.sourceUrl}
            onChange={(event) => updateField('sourceUrl', event.target.value)}
            placeholder="https://…"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={Boolean(errors.sourceUrl)}
            aria-describedby={
              errors.sourceUrl ? 'edit-source-url-error' : undefined
            }
            className={cn(fieldClassName, 'mt-2 h-11')}
          />
          {errors.sourceUrl ? (
            <p
              id="edit-source-url-error"
              role="alert"
              className={errorClassName}
            >
              {errors.sourceUrl}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="edit-workflow-state" className={labelClassName}>
            Where should it go?
          </label>
          <div className="relative mt-2">
            <select
              id="edit-workflow-state"
              value={form.workflowState}
              onChange={(event) => {
                if (isWorkflowState(event.target.value)) {
                  updateField('workflowState', event.target.value)
                }
              }}
              className={cn(
                fieldClassName,
                'h-11 appearance-none pr-10',
              )}
            >
              {WORKFLOW_STATES.map((workflowState) => (
                <option key={workflowState} value={workflowState}>
                  {WORKFLOW_META[workflowState].label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="edit-status" className={labelClassName}>
            Status
            <span className="ml-2 text-xs font-normal text-muted-foreground">
              Optional
            </span>
          </label>
          <input
            id="edit-status"
            type="text"
            value={form.status}
            onChange={(event) => updateField('status', event.target.value)}
            placeholder="e.g. want_to_watch"
            maxLength={40}
            aria-invalid={Boolean(errors.status)}
            aria-describedby={errors.status ? 'edit-status-error' : undefined}
            className={cn(fieldClassName, 'mt-2 h-11')}
          />
          {errors.status ? (
            <p id="edit-status-error" role="alert" className={errorClassName}>
              {errors.status}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="edit-rating" className={labelClassName}>
            Rating
            <span className="ml-2 text-xs font-normal text-muted-foreground">
              Optional, out of 10
            </span>
          </label>
          <input
            id="edit-rating"
            type="number"
            inputMode="decimal"
            min={0}
            max={10}
            step={0.1}
            value={form.rating}
            onChange={(event) => updateField('rating', event.target.value)}
            aria-invalid={Boolean(errors.rating)}
            aria-describedby={errors.rating ? 'edit-rating-error' : undefined}
            className={cn(fieldClassName, 'mt-2 h-11')}
          />
          {errors.rating ? (
            <p id="edit-rating-error" role="alert" className={errorClassName}>
              {errors.rating}
            </p>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor="edit-personal-notes" className={labelClassName}>
          Personal notes
        </label>
        <textarea
          id="edit-personal-notes"
          value={form.personalNotes}
          onChange={(event) => updateField('personalNotes', event.target.value)}
          rows={4}
          maxLength={2000}
          placeholder="Notes just for you — why this matters, what to try next…"
          className={cn(
            fieldClassName,
            'mt-2 min-h-28 resize-y py-3 leading-6',
          )}
        />
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSaving}
          className="h-11 w-full rounded-xl px-4 sm:w-auto"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSaving}
          className="h-11 w-full gap-2 rounded-xl px-5 sm:w-auto"
        >
          {isSaving ? (
            <LoaderCircle
              className="size-4 animate-spin"
              aria-hidden="true"
            />
          ) : null}
          {isSaving ? 'Saving changes…' : 'Save changes'}
        </Button>
      </div>
    </form>
  )
}
