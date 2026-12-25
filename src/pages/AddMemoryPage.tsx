import { ArrowLeft, NotebookPen } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageIntro } from '@/components/shared/PageIntro'
import { Button } from '@/components/ui/button'
import { usePageTitle } from '@/hooks/usePageTitle'

export function AddMemoryPage() {
  usePageTitle('Add a memory')

  return (
    <>
      <PageIntro
        title="Add a memory"
        description="A simple place to capture what you want to remember."
      />
      <EmptyState
        className="mt-8 sm:mt-10"
        icon={NotebookPen}
        title="Saving memories isn’t available yet"
        description="The library shell is ready. The capture form is not built yet, and nothing is being stored in the meantime."
      >
        <Button
          asChild
          variant="outline"
          className="h-11 w-full gap-2 rounded-xl px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring sm:w-auto"
        >
          <Link to="/">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to library
          </Link>
        </Button>
      </EmptyState>
    </>
  )
}
