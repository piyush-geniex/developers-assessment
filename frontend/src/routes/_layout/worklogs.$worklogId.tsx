import { useQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import PendingItems from "@/components/Pending/PendingItems"

const API_BASE = `${import.meta.env.VITE_API_URL}/api/v1`

async function fetchWorklogDetail(worklogId: string): Promise<any> {
  const token = localStorage.getItem("access_token")
  const res = await fetch(`${API_BASE}/worklogs/${worklogId}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error("Failed to load worklog")
  return res.json()
}

export const Route = createFileRoute("/_layout/worklogs/$worklogId")({
  component: WorklogDetailPage,
  head: () => ({
    meta: [{ title: "Worklog detail - Payment Dashboard" }],
  }),
})

function WorklogDetailPage() {
  const { worklogId } = Route.useParams()
  const { data, isLoading, error } = useQuery({
    queryKey: ["worklog", worklogId],
    queryFn: () => fetchWorklogDetail(worklogId),
  })

  if (isLoading) return <PendingItems />
  if (error) {
    return (
      <div className="text-destructive py-4">
        Failed to load worklog. Please try again.
      </div>
    )
  }
  if (!data) return null

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/worklogs">← Back to worklogs</Link>
        </Button>
      </div>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Worklog detail</h1>
        <p className="text-muted-foreground">
          Task: {data.task_name} · {data.freelancer_email} · Earned $
          {data.earned.toFixed(2)} · {data.status}
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          Created: {data.created_at}
        </p>
      </div>
      <div>
        <h2 className="text-lg font-semibold mb-2">Time entries</h2>
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Hours</TableHead>
                <TableHead>Rate</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Logged at</TableHead>
                <TableHead>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data.time_entries ?? []).length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground"
                  >
                    No time entries.
                  </TableCell>
                </TableRow>
              ) : (
                (data.time_entries ?? []).map((entry: any) => (
                  <TableRow key={entry.id}>
                    <TableCell>{entry.hours}</TableCell>
                    <TableCell>${entry.rate.toFixed(2)}</TableCell>
                    <TableCell>{entry.description ?? "—"}</TableCell>
                    <TableCell>{entry.logged_at}</TableCell>
                    <TableCell>
                      ${(entry.hours * entry.rate).toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
