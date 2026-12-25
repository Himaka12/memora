import {
  CircleAlert,
  CircleCheck,
  ImagePlus,
  LoaderCircle,
  X,
} from 'lucide-react'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { useMemories } from '@/hooks/useMemories'
import { getCoverFileError } from '@/lib/memory-repository'
import { cn } from '@/lib/utils'
import type { MemoryInput } from '@/types/memory'

type DropNotice = {
  tone: 'success' | 'error'
  message: string
}

function hasFilePayload(event: DragEvent): boolean {
  const types = Array.from(event.dataTransfer?.types ?? [])

  return (
    types.includes('Files') ||
    types.some((type) => type.startsWith('image/'))
  )
}

function getDroppedFiles(event: DragEvent): File[] {
  const transfer = event.dataTransfer

  if (!transfer) {
    return []
  }

  if (transfer.files.length > 0) {
    return Array.from(transfer.files)
  }

  return Array.from(transfer.items)
    .filter((item) => item.kind === 'file')
    .map((item) => item.getAsFile())
    .filter((file): file is File => file !== null)
}

function getScreenshotTitle(file: File): string {
  const nameWithoutExtension = file.name
    .replace(/\.[^.]+$/, '')
    .trim()
    .slice(0, 120)

  if (nameWithoutExtension) {
    return nameWithoutExtension
  }

  const date = new Date(file.lastModified)
  const fallback = new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(Number.isNaN(date.getTime()) ? new Date() : date)

  return `Screenshot — ${fallback}`
}

function getScreenshotInput(file: File): MemoryInput {
  return {
    title: getScreenshotTitle(file),
    description: '',
    itemType: 'image',
    category: 'Screenshots',
    tags: ['screenshot'],
    personalNotes: '',
    sourceUrl: null,
    workflowState: 'inbox',
    status: null,
    rating: null,
  }
}

export function ScreenshotDropZone() {
  const { addMemory } = useMemories()
  const [isDragging, setIsDragging] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [notice, setNotice] = useState<DropNotice | null>(null)
  const dragDepthRef = useRef(0)
  const processingRef = useRef(false)

  useEffect(() => {
    if (!notice) {
      return
    }

    const timeout = window.setTimeout(() => setNotice(null), 8000)

    return () => window.clearTimeout(timeout)
  }, [notice])

  const handleFiles = useCallback(
    async (files: File[]) => {
      if (processingRef.current) {
        return
      }

      if (files.length === 0) {
        setNotice({
          tone: 'error',
          message: 'No image file was found in that drop.',
        })
        return
      }

      processingRef.current = true
      setIsSaving(true)
      let addedCount = 0
      let firstError: string | null = null

      for (const file of files) {
        const validationError = getCoverFileError(file)

        if (validationError) {
          firstError ??= validationError
          continue
        }

        try {
          const result = await addMemory(getScreenshotInput(file), file)
          addedCount += 1

          if (result.warning) {
            firstError ??= result.warning
          }
        } catch (error) {
          firstError ??=
            error instanceof Error
              ? error.message
              : 'We couldn’t add that screenshot. Please try again.'
        }
      }

      setIsSaving(false)
      processingRef.current = false

      if (addedCount > 0) {
        setNotice(
          firstError
            ? {
                tone: 'error',
                message: `Added ${addedCount} to your Inbox, but there was a problem: ${firstError}`,
              }
            : {
                tone: 'success',
                message:
                  addedCount === 1
                    ? 'Screenshot added to your Inbox.'
                    : `${addedCount} screenshots added to your Inbox.`,
              },
        )
        return
      }

      setNotice({
        tone: 'error',
        message:
          firstError ??
          'We couldn’t add that screenshot. Choose an image under 8 MB.',
      })
    },
    [addMemory],
  )

  useEffect(() => {
    const handleDragEnter = (event: DragEvent) => {
      if (!hasFilePayload(event)) {
        return
      }

      event.preventDefault()
      dragDepthRef.current += 1
      setIsDragging(true)
    }

    const handleDragOver = (event: DragEvent) => {
      if (!hasFilePayload(event)) {
        return
      }

      event.preventDefault()

      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = 'copy'
      }
    }

    const handleDragLeave = () => {
      if (dragDepthRef.current === 0) {
        return
      }

      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)

      if (dragDepthRef.current === 0) {
        setIsDragging(false)
      }
    }

    const handleDrop = (event: DragEvent) => {
      if (!hasFilePayload(event)) {
        return
      }

      event.preventDefault()
      dragDepthRef.current = 0
      setIsDragging(false)
      void handleFiles(getDroppedFiles(event))
    }

    const handleWindowBlur = () => {
      dragDepthRef.current = 0
      setIsDragging(false)
    }

    window.addEventListener('dragenter', handleDragEnter)
    window.addEventListener('dragover', handleDragOver)
    window.addEventListener('dragleave', handleDragLeave)
    window.addEventListener('drop', handleDrop)
    window.addEventListener('blur', handleWindowBlur)

    return () => {
      window.removeEventListener('dragenter', handleDragEnter)
      window.removeEventListener('dragover', handleDragOver)
      window.removeEventListener('dragleave', handleDragLeave)
      window.removeEventListener('drop', handleDrop)
      window.removeEventListener('blur', handleWindowBlur)
    }
  }, [handleFiles])

  return (
    <>
      {isDragging || isSaving ? (
        <div className="pointer-events-none fixed inset-0 z-[65] flex items-center justify-center bg-background/80 p-5 backdrop-blur-sm">
          <div className="flex w-full max-w-md flex-col items-center rounded-[2rem] border-2 border-dashed border-brand/50 bg-card px-6 py-10 text-center shadow-float">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-brand">
              {isSaving ? (
                <LoaderCircle
                  className="size-6 animate-spin"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              ) : (
                <ImagePlus
                  className="size-6"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              )}
            </span>
            <p
              role="status"
              className="mt-5 text-xl font-semibold tracking-[-0.03em] text-foreground"
            >
              {isSaving
                ? 'Adding screenshot to your Inbox…'
                : 'Drop the screenshot to save it to Inbox'}
            </p>
            <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              {isSaving
                ? 'Your image is uploading securely.'
                : 'We’ll create an Image memory for you. You can add details and collections later.'}
            </p>
          </div>
        </div>
      ) : null}

      {notice ? (
        <div
          role={notice.tone === 'error' ? 'alert' : 'status'}
          className={cn(
            'fixed bottom-24 left-1/2 z-[70] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-2.5 rounded-2xl border bg-card/95 px-4 py-3 text-sm leading-6 shadow-float backdrop-blur-xl lg:bottom-8',
            notice.tone === 'error'
              ? 'border-destructive/20 text-destructive'
              : 'border-brand/20 text-foreground',
          )}
        >
          {notice.tone === 'error' ? (
            <CircleAlert
              className="mt-1 size-4 shrink-0"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          ) : (
            <CircleCheck
              className="mt-1 size-4 shrink-0 text-brand"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          )}
          <p className="min-w-0 flex-1">{notice.message}</p>
          <button
            type="button"
            aria-label="Dismiss screenshot message"
            onClick={() => setNotice(null)}
            className="-my-2 -mr-2 inline-flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </>
  )
}
