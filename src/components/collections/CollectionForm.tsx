import { LoaderCircle } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { AuthMessage } from '@/components/auth/AuthMessage'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { CollectionInput } from '@/types/collection'

type CollectionFormProps = {
  initialName?: string
  initialDescription?: string
  submitLabel: string
  onSubmit: (input: CollectionInput) => Promise<void> | void
  onCancel?: () => void
}

const fieldClassName =
  'w-full rounded-xl border border-border bg-card px-3.5 text-sm text-foreground shadow-[0_1px_2px_0_rgba(32,33,36,0.02)] outline-none transition-colors placeholder:text-muted-foreground focus:border-ring aria-invalid:border-destructive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-primary'

export function CollectionForm({
  initialName = '',
  initialDescription = '',
  submitLabel,
  onSubmit,
  onCancel,
}: CollectionFormProps) {
  const [name, setName] = useState(initialName)
  const [description, setDescription] = useState(initialDescription)
  const [nameError, setNameError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    const trimmedName = name.trim()

    if (!trimmedName) {
      setNameError('Give this collection a name.')
      document.getElementById('collection-name')?.focus()
      return
    }

    if (trimmedName.length > 80) {
      setNameError('Keep the collection name to 80 characters or fewer.')
      document.getElementById('collection-name')?.focus()
      return
    }

    setNameError(null)
    setFormError(null)
    setIsSubmitting(true)

    try {
      await onSubmit({
        name: trimmedName,
        description: description.trim(),
      })
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'We couldn’t save that collection. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={isSubmitting}
      className="space-y-5"
    >
      {formError ? <AuthMessage tone="error">{formError}</AuthMessage> : null}

      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label
            htmlFor="collection-name"
            className="text-sm font-medium text-foreground"
          >
            Collection name
          </label>
          <span className="text-xs font-normal text-muted-foreground">
            Required
          </span>
        </div>
        <input
          id="collection-name"
          type="text"
          name="collection-name"
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            setNameError(null)
            setFormError(null)
          }}
          maxLength={80}
          autoComplete="off"
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? 'collection-name-error' : undefined}
          className={cn(fieldClassName, 'mt-2 h-11')}
        />
        {nameError ? (
          <p
            id="collection-name-error"
            role="alert"
            className="mt-1.5 text-xs leading-5 font-medium text-destructive"
          >
            {nameError}
          </p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="collection-description"
          className="text-sm font-medium text-foreground"
        >
          Description
          <span className="ml-2 text-xs font-normal text-muted-foreground">
            Optional
          </span>
        </label>
        <textarea
          id="collection-description"
          name="collection-description"
          value={description}
          onChange={(event) => {
            setDescription(event.target.value)
            setFormError(null)
          }}
          rows={3}
          placeholder="What connects these memories?"
          className={cn(
            fieldClassName,
            'mt-2 min-h-24 resize-y py-3 leading-6',
          )}
        />
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-end">
        {onCancel ? (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
            className="h-11 w-full rounded-xl px-4 sm:w-auto"
          >
            Cancel
          </Button>
        ) : null}
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-11 w-full gap-2 rounded-xl px-5 sm:w-auto"
        >
          {isSubmitting ? (
            <LoaderCircle
              className="size-4 animate-spin"
              aria-hidden="true"
            />
          ) : null}
          {isSubmitting ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
