import { LoaderCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { BrandLogo } from '@/components/layout/BrandLogo'
import { ThemeToggle } from '@/components/layout/ThemeToggle'
import { Card, CardContent } from '@/components/ui/card'

type AuthLayoutProps = {
  title: string
  description: string
  children: ReactNode
}

export function AuthLayout({
  title,
  description,
  children,
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col px-5 py-6 sm:px-8 sm:py-8">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
        <BrandLogo />
        <div className="flex items-center gap-2">
          <p className="hidden text-xs text-muted-foreground sm:block">
            Your personal life library
          </p>
          <ThemeToggle compact />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center py-10 sm:py-14">
        <div className="w-full max-w-[27rem]">
          <Card className="gap-0 rounded-[1.75rem] border border-border/80 bg-card py-0 shadow-soft ring-0">
            <CardContent className="p-6 sm:p-8">
              <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-brand uppercase">
                MEMORA account
              </p>
              <h1 className="mt-3 text-balance text-[2.1rem] leading-[1.1] font-semibold tracking-[-0.04em] text-foreground sm:text-[2.35rem]">
                {title}
              </h1>
              <p className="mt-2.5 text-pretty text-sm leading-6 text-muted-foreground">
                {description}
              </p>
              {children}
            </CardContent>
          </Card>
          <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">
            A quiet place for the things worth remembering.
          </p>
        </div>
      </main>
    </div>
  )
}

export function AuthLoadingScreen({
  label = 'Checking your session…',
}: {
  label?: string
}) {
  return (
    <div className="flex min-h-dvh flex-col px-5 py-6 sm:px-8 sm:py-8">
      <header className="mx-auto w-full max-w-5xl">
        <BrandLogo />
      </header>
      <main className="flex flex-1 items-center justify-center py-10">
        <div
          role="status"
          className="flex flex-col items-center gap-3 text-center"
        >
          <span className="flex size-11 items-center justify-center rounded-2xl bg-accent text-brand">
            <LoaderCircle
              className="size-5 animate-spin"
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </span>
          <p className="text-sm text-muted-foreground">{label}</p>
        </div>
      </main>
    </div>
  )
}
