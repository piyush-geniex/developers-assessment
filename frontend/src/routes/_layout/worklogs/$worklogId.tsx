import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Suspense } from "react"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import AddTimeEntry from "@/components/Worklogs/AddTimeEntry"
import PendingItems from "@/components/Pending/PendingItems"

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000"
const API_V1 = `${API_BASE}/api/v1`

async function fetchWorklogDetail(worklogId: string): Promise<any> {
  const token = localStorage.getItem("access_token")
  const res = await fetch(`${API_V1}/worklogs/${worklogId}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error("Failed to load worklog")
  return res.json()
}

export const Route = createFileRoute("/_layout/worklogs/$worklogId")({
  component: WorklogDetailPage,
  head: () => ({
    meta: [{ title: "Worklog detail - FastAPI Cloud" }],
  }),
})

function WorklogDetailContent() {
  const { worklogId } = Route.useParams()
  const { data } = useSuspenseQuery({
    queryKey: ["worklog", worklogId],
    queryFn: () => fetchWorklogDetail(worklogId),
  })

  const worklog = data?.worklog
  const entries = data?.entries ?? []

  if (!worklog) {
    return <p className="text-muted-foreground">Worklog not found.</p>
  }

  const totalAmount = entries.reduce(
    (sum: number, e: any) => sum + e.hours * e.rate,
    0
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <Link to="/worklogs">
          <Button variant="outline" size="sm">
            Back to list
          </Button>
        </Link>
        <AddTimeEntry worklogId={worklogId} />
      </div>
      <div className="rounded-lg border p-4 space-y-2">
        <h2 className="text-lg font-semibold">{worklog.task_name}</h2>
        <p className="text-sm text-muted-foreground">
          Owner ID: <span className="font-mono">{worklog.owner_id}</span>
        </p>
        <p className="text-sm">
          Status: {worklog.remittance_id ? "REMITTED" : "UNREMITTED"}
        </p>
        <p className="text-sm">Total amount: {totalAmount.toFixed(2)}</p>
        <p className="text-sm text-muted-foreground">
          Created: {worklog.created_at}
        </p>
      </div>
      <div>
        <h3 className="text-md font-semibold mb-2">Time entries</h3>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Hours</TableHead>
              <TableHead>Rate</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No time entries
                </TableCell>
              </TableRow>
            ) : (
              entries.map((e: any) => (
                <TableRow key={e.id}>
                  <TableCell>{e.entry_date}</TableCell>
                  <TableCell>{e.hours}</TableCell>
                  <TableCell>{e.rate}</TableCell>
                  <TableCell>{(e.hours * e.rate).toFixed(2)}</TableCell>
                  <TableCell>{e.created_at}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

function WorklogDetailPage() {
  return (
    <Suspense fallback={<PendingItems />}>
      <WorklogDetailContent />
    </Suspense>
  )
}
