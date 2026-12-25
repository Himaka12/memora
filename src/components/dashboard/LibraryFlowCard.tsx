import { Card, CardContent } from '@/components/ui/card'
import { WORKFLOW_META } from '@/lib/memory-meta'
import { cn } from '@/lib/utils'
import { WORKFLOW_STATES, type WorkflowState } from '@/types/memory'

type LibraryFlowCardProps = {
  counts: Record<WorkflowState, number>
  total: number
}

const barClassName: Record<WorkflowState, string> = {
  inbox: 'bg-brand',
  organized: 'bg-sun',
  archived: 'bg-brand/45',
}

export function LibraryFlowCard({ counts, total }: LibraryFlowCardProps) {
  return (
    <Card className="h-full rounded-[1.4rem] border border-border/80 bg-card py-0 shadow-soft ring-0">
      <CardContent className="flex h-full flex-col p-5 sm:p-6">
        <h2 className="text-[1.1rem] font-semibold tracking-[-0.025em] text-foreground">
          Library flow
        </h2>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Where your memories are right now.
        </p>

        <div className="mt-6 space-y-5">
          {WORKFLOW_STATES.map((workflowState) => {
            const meta = WORKFLOW_META[workflowState]
            const Icon = meta.icon
            const count = counts[workflowState]
            const percentage =
              total === 0 ? 0 : Math.round((count / total) * 100)

            return (
              <div key={workflowState}>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex min-w-0 items-center gap-2 text-sm font-medium text-foreground">
                    <Icon
                      className="size-4 shrink-0 text-muted-foreground"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    {meta.label}
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">
                    {count} · {percentage}%
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn('h-full rounded-full', barClassName[workflowState])}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
