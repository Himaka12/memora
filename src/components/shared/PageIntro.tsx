import { cn } from '@/lib/utils'

type PageIntroProps = {
  title: string
  description: string
  className?: string
}

export function PageIntro({ title, description, className }: PageIntroProps) {
  return (
    <header className={cn('max-w-3xl', className)}>
      <h1 className="text-balance text-[2.35rem] leading-[1.08] font-semibold tracking-[-0.045em] text-foreground sm:text-[2.75rem] lg:text-[3rem]">
        {title}
      </h1>
      <p className="mt-3 max-w-2xl text-pretty text-[0.95rem] leading-[1.6] text-muted-foreground sm:mt-4 sm:text-base sm:leading-7">
        {description}
      </p>
    </header>
  )
}
