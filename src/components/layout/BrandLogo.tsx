import { Bookmark } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

type BrandLogoProps = {
  className?: string
}

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <Link
      to="/"
      aria-label="MEMORA — home"
      className={cn(
        'group inline-flex min-h-11 w-fit items-center gap-3 rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-solid focus-visible:outline-primary',
        className,
      )}
    >
      <span
        className="flex size-9 items-center justify-center rounded-[0.8rem] text-white shadow-[0_12px_24px_-12px_rgba(198,95,11,0.55)] transition-transform duration-200 group-hover:-translate-y-0.5 motion-reduce:transition-none"
        style={{
          backgroundImage:
            'linear-gradient(135deg, var(--brand), var(--sun))',
        }}
      >
        <Bookmark className="size-[1.05rem]" strokeWidth={2.1} aria-hidden="true" />
      </span>
      <span className="text-[0.8rem] font-semibold tracking-[0.22em] text-foreground">
        MEMORA
      </span>
    </Link>
  )
}
