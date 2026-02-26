import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import { Search } from "lucide-react"
import { Suspense, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import AddWorklog from "@/components/Worklogs/AddWorklog"
import PendingItems from "@/components/Pending/PendingItems"
import useAuth from "@/hooks/useAuth"

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000"
const API_V1 = `${API_BASE}/api/v1`

async function fetchWorklogs(params: {
  skip?: number
  limit?: number
  remittance_status?: string
  date_from?: string
  date_to?: string
}): Promise<any> {
  const token = localStorage.getItem("access_token")
  const q = new URLSearchParams()
  if (params.skip != null) q.set("skip", String(params.skip))
  if (params.limit != null) q.set("limit", String(params.limit))
  if (params.remittance_status) q.set("remittance_status", params.remittance_status)
  if (params.date_from) q.set("date_from", params.date_from)
  if (params.date_to) q.set("date_to", params.date_to)
  const res = await fetch(`${API_V1}/worklogs/?${q}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error("Failed to load worklogs")
  return res.json()
}

export const Route = createFileRoute("/_layout/worklogs/")({
  component: WorklogsIndexPage,
  head: () => ({
    meta: [{ title: "Worklogs - FastAPI Cloud" }],
  }),
})

function WorklogsTableContent() {
  const { user: currentUser } = useAuth()
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("")
  const [page, setPage] = useState(1)
  const pageSize = 10

  const params: any = { skip: 0, limit: 1000 }
  if (statusFilter) params.remittance_status = statusFilter
  if (dateFrom) params.date_from = dateFrom
  if (dateTo) params.date_to = dateTo

  const { data } = useSuspenseQuery({
    queryKey: ["worklogs", params],
    queryFn: () => fetchWorklogs(params),
  })

  const allData = data?.data ?? []
  const total = data?.count ?? 0
  const displayed = allData.slice((page - 1) * pageSize, page * pageSize)
  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  if (currentUser && !currentUser.is_superuser) {
    return (
      <p className="text-muted-foreground">You need admin access to view worklogs.</p>
    )
  }

  if (allData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12">
        <div className="rounded-full bg-muted p-4 mb-4">
          <Search className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold">No worklogs found</h3>
        <p className="text-muted-foreground">
          Adjust filters or add worklogs to get started
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <label className="text-sm text-muted-foreground">Date from</label>
          <input
            type="date"
            className="border rounded px-2 py-1 text-sm"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value)
              setPage(1)
            }}
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-muted-foreground">Date to</label>
          <input
            type="date"
            className="border rounded px-2 py-1 text-sm"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value)
              setPage(1)
            }}
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-muted-foreground">Status</label>
          <select
            className="border rounded px-2 py-1 text-sm"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
          >
            <option value="">All</option>
            <option value="UNREMITTED">Unremitted</option>
            <option value="REMITTED">Remitted</option>
          </select>
        </div>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Task</TableHead>
            <TableHead>Owner ID</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {displayed.map((wl: any) => (
            <TableRow key={wl.id}>
              <TableCell className="font-medium">{wl.task_name}</TableCell>
              <TableCell className="font-mono text-xs">{wl.owner_id}</TableCell>
              <TableCell>{wl.amount}</TableCell>
              <TableCell>{wl.remittance_status}</TableCell>
              <TableCell>{wl.created_at}</TableCell>
              <TableCell className="text-right">
                <Link to="/worklogs/$worklogId" params={{ worklogId: wl.id }}>
                  <Button variant="ghost" size="sm">
                    View
                  </Button>
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Page {page} of {totalPages} ({total} total)
        </p>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}

function WorklogsTable() {
  return (
    <Suspense fallback={<PendingItems />}>
      <WorklogsTableContent />
    </Suspense>
  )
}

function WorklogsIndexPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Worklogs</h1>
          <p className="text-muted-foreground">
            View worklogs and amounts per task. Filter by date range and status.
          </p>
        </div>
        <AddWorklog />
      </div>
      <WorklogsTable />
    </div>
  )
}
