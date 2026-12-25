import { CircleAlert, LoaderCircle, RotateCcw, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useMemories } from '@/hooks/useMemories'

export function MemoryDataNotice() {
  const {
    error,
    clearError,
    pendingCleanupCount,
    retryAttachmentCleanup,
  } = useMemories()
  const [isRetrying, setIsRetrying] = useState(false)

  if (!error && pendingCleanupCount === 0) {
    return null
  }

  const handleRetry = async () => {
    if (isRetrying) {
      return
    }

    setIsRetrying(true)

    try {
      await retryAttachmentCleanup()
    } catch {
      // The provider's notice displays the failure.
    } finally {
      setIsRetrying(false)
    }
  }

  return (
    <div className="mb-5 space-y-3">
      {pendingCleanupCount > 0 ? (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/60 px-4 py-3 text-sm leading-6 sm:flex-row sm:items-center"
        >
          <div className="flex min-w-0 flex-1 items-start gap-2.5">
            <CircleAlert
              className="mt-1 size-4 shrink-0 text-muted-foreground"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <p className="text-muted-foreground">
              {pendingCleanupCount}{' '}
              {pendingCleanupCount === 1 ? 'cover image' : 'cover images'} still
              need to be removed. It is safe to retry.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRetry}
            disabled={isRetrying}
            className="h-9 shrink-0 gap-1.5 rounded-xl"
          >
            {isRetrying ? (
              <LoaderCircle
                className="size-3.5 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <RotateCcw className="size-3.5" aria-hidden="true" />
            )}
            {isRetrying ? 'Retrying…' : 'Retry cleanup'}
          </Button>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm leading-6 text-destructive"
        >
          <CircleAlert
            className="mt-1 size-4 shrink-0"
            strokeWidth={1.8}
            aria-hidden="true"
          />
          <p className="min-w-0 flex-1">{error}</p>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={clearError}
            className="-my-2 -mr-2 inline-flex size-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  )
}
