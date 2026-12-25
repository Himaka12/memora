import {
  Bookmark,
  Film,
  Link2,
  Music2,
  Plus,
  ShoppingBag,
} from 'lucide-react'
import { Link } from 'react-router'
import { PageIntro } from '@/components/shared/PageIntro'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { usePageTitle } from '@/hooks/usePageTitle'
import { addMemoryPath } from '@/lib/navigation'
import { cn } from '@/lib/utils'

const floatingMemories = [
  { icon: Film, position: 'top-[11%] left-[6%] -rotate-6' },
  { icon: Music2, position: 'top-[7%] right-[6%] rotate-6' },
  { icon: ShoppingBag, position: 'bottom-[12%] left-[5%] rotate-3' },
  { icon: Link2, position: 'bottom-[6%] right-[7%] -rotate-6' },
]

function MemoryIllustration({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative mx-auto aspect-square w-full max-w-[13rem] sm:max-w-[16rem]',
        className,
      )}
    >
      <div className="absolute inset-[22%] rounded-[2.75rem] bg-brand/15 blur-2xl" />
      <div className="absolute top-1/2 left-1/2 z-10 flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[1.6rem] bg-brand text-white shadow-float sm:size-24 sm:rounded-[1.9rem]">
        <Bookmark className="size-8 sm:size-9" strokeWidth={1.9} />
      </div>
      {floatingMemories.map(({ icon: Icon, position }) => (
        <div
          key={position}
          className={cn(
            'absolute flex size-12 items-center justify-center rounded-2xl border border-border bg-card text-muted-foreground shadow-float sm:size-14',
            position,
          )}
        >
          <Icon className="size-5 sm:size-[1.35rem]" strokeWidth={1.8} />
        </div>
      ))}
    </div>
  )
}

export function LibraryPage() {
  usePageTitle('Library')

  return (
    <>
      <PageIntro
        title="Your library"
        description="A calm home for the films, music, ideas, and little discoveries you want to keep close."
      />

      <Card className="relative mt-6 overflow-hidden rounded-[1.65rem] border border-border/80 bg-card py-0 shadow-soft ring-0 sm:mt-10 sm:rounded-[1.9rem]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-24 size-80 rounded-full bg-brand/10 blur-3xl"
        />
        <CardContent className="relative grid items-center gap-6 px-5 py-8 sm:gap-8 sm:px-10 sm:py-12 xl:grid-cols-[minmax(0,1.05fr)_minmax(15rem,0.72fr)] xl:gap-12 xl:px-14 xl:py-14 2xl:px-16 2xl:py-16">
          <div className="order-2 text-center xl:order-1 xl:text-left">
            <h2 className="text-balance text-[1.65rem] leading-[1.15] font-semibold tracking-[-0.035em] text-foreground sm:text-4xl">
              A blank page, in the best way.
            </h2>
            <p className="mx-auto mt-3.5 max-w-[34rem] text-pretty text-[0.95rem] leading-[1.65] text-muted-foreground sm:mt-4 sm:text-[0.975rem] sm:leading-7 xl:mx-0">
              Start with a film to watch, a song to find again, or an idea you
              don’t want to lose. Everything you keep will gather here, ready
              when you need it.
            </p>
            <Button
              asChild
              className="mt-6 h-11 w-full gap-2 rounded-xl px-5 text-[0.9rem] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring sm:mt-7 sm:w-auto"
            >
              <Link to={addMemoryPath}>
                <Plus className="size-4" aria-hidden="true" />
                Add your first memory
              </Link>
            </Button>
          </div>

          <MemoryIllustration className="order-1 xl:order-2" />
        </CardContent>
      </Card>
    </>
  )
}
