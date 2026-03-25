import { createFileRoute, Link } from "@tanstack/react-router"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { clearPaymentBatchDraft, loadPaymentBatchDraft } from "@/mock/paymentBatchStore"

export const Route = createFileRoute("/_layout/settings")({
  component: UserSettings,
  head: () => ({
    meta: [
      {
        title: "Settings - Worklog Payments",
      },
    ],
  }),
})

function UserSettings() {
  const draft = loadPaymentBatchDraft()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          This assessment runs with mock data and does not connect to the backend.
        </p>
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-2 text-sm">
          <div>
            Selected worklogs: <span className="font-medium">{draft.selected_worklog_ids.length}</span>
          </div>
          <div>
            Excluded worklogs: <span className="font-medium">{draft.excluded_worklog_ids.length}</span>
          </div>
          <div>
            Excluded freelancers: <span className="font-medium">{draft.excluded_freelancer_ids.length}</span>
          </div>
          <div>
            Excluded time entries: <span className="font-medium">{draft.excluded_time_entry_ids.length}</span>
          </div>
          <div className="font-mono text-xs text-muted-foreground">
            Date range: {draft.date_start ?? "-"} → {draft.date_end ?? "-"}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/worklogs" aria-label="Go to worklogs">
            <Button variant="secondary">Worklogs</Button>
          </Link>
          <Link to="/payments" aria-label="Go to payments review">
            <Button variant="secondary">Payments</Button>
          </Link>
          <Button
            variant="destructive"
            onClick={() => {
              clearPaymentBatchDraft()
              window.location.reload()
            }}
            aria-label="Clear payment batch draft"
          >
            Clear batch draft
          </Button>
        </div>
      </Card>
    </div>
  )
}
