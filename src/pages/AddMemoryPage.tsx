import {
  ChevronDown,
  ImagePlus,
  Info,
  LoaderCircle,
  Plus,
  X,
} from 'lucide-react'
import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { PageIntro } from '@/components/shared/PageIntro'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useMemories } from '@/hooks/useMemories'
import { usePageTitle } from '@/hooks/usePageTitle'
import { getMemoryCategories } from '@/lib/library-filters'
import { MEMORY_TYPE_META, WORKFLOW_META } from '@/lib/memory-meta'
import {
  COVER_FILE_ACCEPT,
  getCoverFileError,
} from '@/lib/memory-repository'
import type { CreatedMemoryLocationState } from '@/lib/navigation'
import { cn } from '@/lib/utils'
import {
  MEMORY_TYPES,
  WORKFLOW_STATES,
  isMemoryType,
  isWorkflowState,
  type MemoryInput,
  type MemoryType,
  type WorkflowState,
} from '@/types/memory'

type MemoryFormState = {
  title: string
  description: string
  itemType: MemoryType
  category: string
  tags: string
  personalNotes: string
  sourceUrl: string
  workflowState: WorkflowState
}

type MemoryFormErrors = {
  title?: string
  sourceUrl?: string
}

type ImagePreview = {
  file: File
  dataUrl: string
  fileName: string
}

const EMPTY_FORM: MemoryFormState = {
  title: '',
  description: '',
  itemType: 'note',
  category: '',
  tags: '',
  personalNotes: '',
  sourceUrl: '',
  workflowState: 'inbox',
}

function getInitialForm(search: string): MemoryFormState {
  const requestedType = new URLSearchParams(search).get('type')

  return {
    ...EMPTY_FORM,
    itemType:
      requestedType && isMemoryType(requestedType)
        ? requestedType
        : EMPTY_FORM.itemType,
  }
}

const fieldClassName =
  'w-full rounded-xl border border-border bg-card px-3.5 text-sm text-foreground shadow-[0_1px_2px_0_rgba(32,33,36,0.02)] outline-none transition-colors placeholder:text-muted-foreground focus:border-ring aria-invalid:border-destructive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary'

const fieldErrorClassName = 'mt-1.5 text-xs leading-5 font-medium text-destructive'

function isWebUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function validateForm(form: MemoryFormState): MemoryFormErrors {
  const errors: MemoryFormErrors = {}
  const title = form.title.trim()

  if (!title) {
    errors.title = 'Add a title so this memory is easy to find.'
  } else if (title.length > 120) {
    errors.title = 'Keep the title to 120 characters or fewer.'
  }

  const rawSourceUrl = form.sourceUrl.trim()

  if (rawSourceUrl && !isWebUrl(rawSourceUrl)) {
    errors.sourceUrl =
      'Enter a complete web address starting with http:// or https://.'
  }

  return errors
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

export function AddMemoryPage() {
  usePageTitle('Add a memory')

  const { memories, addMemory } = useMemories()
  const navigate = useNavigate()
  const location = useLocation()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState<MemoryFormState>(() =>
    getInitialForm(location.search),
  )
  const [errors, setErrors] = useState<MemoryFormErrors>({})
  const [imagePreview, setImagePreview] = useState<ImagePreview | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const [isReadingImage, setIsReadingImage] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const categories = useMemo(() => getMemoryCategories(memories), [memories])

  const updateField = <K extends keyof MemoryFormState>(
    field: K,
    value: MemoryFormState[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }))
    setSaveError(null)

    if (field === 'title') {
      setErrors((current) =>
        current.title ? { ...current, title: undefined } : current,
      )
    }

    if (field === 'sourceUrl') {
      setErrors((current) =>
        current.sourceUrl
          ? { ...current, sourceUrl: undefined }
          : current,
      )
    }
  }

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) {
      return
    }

    setImageError(null)

    const validationError = getCoverFileError(file)

    if (validationError) {
      setImageError(validationError)
      return
    }

    setImagePreview(null)
    setIsReadingImage(true)

    const reader = new FileReader()

    reader.onload = () => {
      setIsReadingImage(false)

      if (typeof reader.result === 'string') {
        setImagePreview({
          file,
          dataUrl: reader.result,
          fileName: file.name,
        })
      } else {
        setImageError('We couldn’t read that image. Try another one.')
      }
    }

    reader.onerror = () => {
      setIsReadingImage(false)
      setImageError('We couldn’t read that image. Try another one.')
    }

    reader.readAsDataURL(file)
  }

  const removeImage = () => {
    setImagePreview(null)
    setImageError(null)
    setIsReadingImage(false)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isReadingImage || isSaving) {
      return
    }

    const nextErrors = validateForm(form)
    setErrors(nextErrors)
    setSaveError(null)

    if (nextErrors.title || nextErrors.sourceUrl) {
      document
        .getElementById(
          nextErrors.title ? 'memory-title' : 'memory-source-url',
        )
        ?.focus()
      return
    }

    const input: MemoryInput = {
      title: form.title.trim(),
      description: form.description.trim(),
      itemType: form.itemType,
      category: form.category.trim(),
      tags: parseTags(form.tags),
      personalNotes: form.personalNotes.trim(),
      sourceUrl: form.sourceUrl.trim() || null,
      workflowState: form.workflowState,
      status: null,
      rating: null,
    }

    setIsSaving(true)

    try {
      const result = await addMemory(input, imagePreview?.file ?? null)
      const locationState: CreatedMemoryLocationState = {
        createdMemoryId: result.memory.id,
        createdMemoryWarning: result.warning,
      }

      navigate('/library', { state: locationState })
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : 'We couldn’t save this memory. Please try again.',
      )
      setIsSaving(false)
    }
  }

  return (
    <>
      <PageIntro
        title="Add a memory"
        description="A title is all you need. Add anything else that will help future-you remember."
      />

      <p className="mt-3 flex items-start gap-1.5 text-xs leading-5 text-muted-foreground sm:items-center">
        <Info
          className="mt-0.5 size-3.5 shrink-0 sm:mt-0"
          strokeWidth={1.8}
          aria-hidden="true"
        />
        Your memory will be saved privately to your account.
      </p>

      <Card className="mt-6 max-w-4xl overflow-hidden rounded-[1.75rem] border border-border/80 bg-card py-0 shadow-soft ring-0 sm:mt-8 sm:rounded-[1.9rem]">
        <CardContent className="p-5 sm:p-8 lg:p-10">
          <form
            noValidate
            onSubmit={handleSubmit}
            aria-label="Add a memory"
            aria-busy={isSaving}
            className="space-y-6"
          >
            {saveError ? (
              <div
                role="alert"
                className="rounded-2xl border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-sm leading-6 text-destructive"
              >
                {saveError}
              </div>
            ) : null}

            <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_14rem]">
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <label
                    htmlFor="memory-title"
                    className="text-sm font-medium text-foreground"
                  >
                    Title
                  </label>
                  <span className="text-xs font-normal text-muted-foreground">
                    Required
                  </span>
                </div>
                <input
                  id="memory-title"
                  type="text"
                  value={form.title}
                  onChange={(event) =>
                    updateField('title', event.target.value)
                  }
                  placeholder="What do you want to remember?"
                  autoComplete="off"
                  maxLength={120}
                  required
                  aria-invalid={Boolean(errors.title)}
                  aria-describedby={
                    errors.title ? 'memory-title-error' : undefined
                  }
                  className={cn(fieldClassName, 'mt-2 h-11')}
                />
                {errors.title ? (
                  <p
                    id="memory-title-error"
                    role="alert"
                    className={fieldErrorClassName}
                  >
                    {errors.title}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="memory-type"
                  className="text-sm font-medium text-foreground"
                >
                  Memory type
                </label>
                <div className="relative mt-2">
                  <select
                    id="memory-type"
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
                    {MEMORY_TYPES.map((memoryType) => (
                      <option key={memoryType} value={memoryType}>
                        {MEMORY_TYPE_META[memoryType].label}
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

            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label
                  htmlFor="memory-description"
                  className="text-sm font-medium text-foreground"
                >
                  Description or personal note
                </label>
                <span className="text-xs font-normal text-muted-foreground">
                  Optional
                </span>
              </div>
              <textarea
                id="memory-description"
                value={form.description}
                onChange={(event) =>
                  updateField('description', event.target.value)
                }
                placeholder="A few words about why this caught your eye…"
                rows={4}
                maxLength={800}
                className={cn(
                  fieldClassName,
                  'mt-2 min-h-28 resize-y py-3 leading-6',
                )}
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-3">
                <label
                  htmlFor="memory-personal-notes"
                  className="text-sm font-medium text-foreground"
                >
                  Personal notes
                </label>
                <span className="text-xs font-normal text-muted-foreground">
                  Optional
                </span>
              </div>
              <textarea
                id="memory-personal-notes"
                value={form.personalNotes}
                onChange={(event) =>
                  updateField('personalNotes', event.target.value)
                }
                placeholder="Notes just for you — why this matters, what to try next…"
                rows={3}
                maxLength={2000}
                className={cn(
                  fieldClassName,
                  'mt-2 min-h-24 resize-y py-3 leading-6',
                )}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <label
                    htmlFor="memory-category"
                    className="text-sm font-medium text-foreground"
                  >
                    Category
                  </label>
                  <span className="text-xs font-normal text-muted-foreground">
                    Optional
                  </span>
                </div>
                <input
                  id="memory-category"
                  type="text"
                  value={form.category}
                  onChange={(event) =>
                    updateField('category', event.target.value)
                  }
                  placeholder="e.g. Home, Films, Ideas"
                  list="memory-category-options"
                  maxLength={40}
                  className={cn(fieldClassName, 'mt-2 h-11')}
                />
                <datalist id="memory-category-options">
                  {categories.map((category) => (
                    <option key={category} value={category} />
                  ))}
                </datalist>
              </div>

              <div>
                <label
                  htmlFor="memory-tags"
                  className="text-sm font-medium text-foreground"
                >
                  Tags
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    Optional
                  </span>
                </label>
                <input
                  id="memory-tags"
                  type="text"
                  value={form.tags}
                  onChange={(event) =>
                    updateField('tags', event.target.value)
                  }
                  placeholder="weekend, to try, cosy"
                  maxLength={180}
                  aria-describedby="memory-tags-help"
                  className={cn(fieldClassName, 'mt-2 h-11')}
                />
                <p
                  id="memory-tags-help"
                  className="mt-1.5 text-xs leading-5 text-muted-foreground"
                >
                  Separate tags with commas.
                </p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_14rem]">
              <div>
                <label
                  htmlFor="memory-source-url"
                  className="text-sm font-medium text-foreground"
                >
                  Source URL
                  <span className="ml-2 text-xs font-normal text-muted-foreground">
                    Optional
                  </span>
                </label>
                <input
                  id="memory-source-url"
                  type="url"
                  value={form.sourceUrl}
                  onChange={(event) =>
                    updateField('sourceUrl', event.target.value)
                  }
                  placeholder="https://…"
                  inputMode="url"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-invalid={Boolean(errors.sourceUrl)}
                  aria-describedby={
                    errors.sourceUrl
                      ? 'memory-source-url-help memory-source-url-error'
                      : 'memory-source-url-help'
                  }
                  className={cn(fieldClassName, 'mt-2 h-11')}
                />
                <p
                  id="memory-source-url-help"
                  className="mt-1.5 text-xs leading-5 text-muted-foreground"
                >
                  Use the full web address, including https://.
                </p>
                {errors.sourceUrl ? (
                  <p
                    id="memory-source-url-error"
                    role="alert"
                    className={fieldErrorClassName}
                  >
                    {errors.sourceUrl}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="memory-workflow-state"
                  className="text-sm font-medium text-foreground"
                >
                  Where should it go?
                </label>
                <div className="relative mt-2">
                  <select
                    id="memory-workflow-state"
                    value={form.workflowState}
                    onChange={(event) => {
                      if (isWorkflowState(event.target.value)) {
                        updateField('workflowState', event.target.value)
                      }
                    }}
                    aria-describedby="memory-workflow-help"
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
                <p
                  id="memory-workflow-help"
                  className="mt-1.5 text-xs leading-5 text-muted-foreground"
                >
                  New memories start in your Inbox until you choose otherwise.
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-3">
                <span
                  id="memory-image-label"
                  className="text-sm font-medium text-foreground"
                >
                  Cover image
                </span>
                <span className="text-xs font-normal text-muted-foreground">
                  Optional
                </span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept={COVER_FILE_ACCEPT}
                className="hidden"
                onChange={handleImageChange}
                aria-hidden="true"
                tabIndex={-1}
              />

              <div className="mt-2">
                {imagePreview ? (
                  <div className="flex flex-col gap-4 rounded-2xl border border-border bg-muted/40 p-3 sm:flex-row sm:items-center">
                    <div className="h-32 w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:h-24 sm:w-36">
                      <img
                        src={imagePreview.dataUrl}
                        alt="Selected cover preview"
                        className="size-full object-cover"
                        onError={() => {
                          setImagePreview(null)
                          setImageError(
                            'That image could not be displayed. Try another file.',
                          )
                        }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">
                        {imagePreview.fileName}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        Preview only — the image is uploaded when you save.
                      </p>
                      <div className="mt-1 flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex h-11 items-center justify-center rounded-lg px-3 text-xs font-medium text-primary transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary"
                        >
                          Replace
                        </button>
                        <button
                          type="button"
                          onClick={removeImage}
                          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary"
                        >
                          <X className="size-3.5" aria-hidden="true" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ) : isReadingImage ? (
                  <div
                    role="status"
                    className="flex min-h-28 items-center justify-center rounded-2xl border border-dashed border-border bg-muted/35 px-4 py-6 text-sm text-muted-foreground"
                  >
                    Preparing preview…
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-describedby={
                      imageError
                        ? 'memory-image-help memory-image-error'
                        : 'memory-image-help'
                    }
                    className="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/35 px-4 py-6 text-center transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary"
                  >
                    <ImagePlus
                      className="size-5 text-muted-foreground"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    <span className="mt-2 text-sm font-medium text-foreground">
                      Choose a cover image
                    </span>
                    <span className="mt-1 text-xs text-muted-foreground">
                      JPEG, PNG, WebP, GIF or AVIF up to 8 MB
                    </span>
                  </button>
                )}
              </div>

              {!imagePreview ? (
                <p
                  id="memory-image-help"
                  className="mt-2 text-xs leading-5 text-muted-foreground"
                >
                  Optional. The cover is saved privately with this memory.
                </p>
              ) : null}

              {imageError ? (
                <p
                  id="memory-image-error"
                  role="alert"
                  className={fieldErrorClassName}
                >
                  {imageError}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-end">
              <Button
                asChild
                variant="outline"
                className="h-11 w-full gap-2 rounded-xl px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring sm:w-auto"
              >
                <Link to="/library">Cancel</Link>
              </Button>
              <Button
                type="submit"
                disabled={isReadingImage || isSaving}
                className="h-11 w-full gap-2 rounded-xl px-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring sm:w-auto"
              >
                {isSaving ? (
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Plus className="size-4" aria-hidden="true" />
                )}
                {isSaving ? 'Saving memory…' : 'Save to library'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </>
  )
}
