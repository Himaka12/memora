import { Layers3 } from 'lucide-react'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageIntro } from '@/components/shared/PageIntro'
import { usePageTitle } from '@/hooks/usePageTitle'

export function CollectionsPage() {
  usePageTitle('Collections')

  return (
    <>
      <PageIntro
        title="Collections"
        description="A simple way to keep related memories together."
      />
      <EmptyState
        className="mt-8 sm:mt-10"
        icon={Layers3}
        title="Your collections will live here"
        description="Collections aren’t available yet. Once they are, you’ll be able to gather related films, songs, and ideas into groups that make sense to you."
      />
    </>
  )
}
