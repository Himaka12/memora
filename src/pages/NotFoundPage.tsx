import { ArrowLeft, LibraryBig } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageIntro } from '@/components/shared/PageIntro'
import { Button } from '@/components/ui/button'
import { usePageTitle } from '@/hooks/usePageTitle'

export function NotFoundPage() {
  usePageTitle('Page not found')

  return (
    <>
      <PageIntro
        title="Page not found"
        description="The address may be old, or the page may have moved."
      />
      <EmptyState
        className="mt-8 sm:mt-10"
        icon={LibraryBig}
        title="This page isn’t on the shelf"
        description="Head back to your library to find what you’re looking for."
      >
        <Button
          asChild
          className="h-11 w-full gap-2 rounded-xl px-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring sm:w-auto"
        >
          <Link to="/library">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to library
          </Link>
        </Button>
      </EmptyState>
    </>
  )
}
