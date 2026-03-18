import { useQuery } from "@tanstack/react-query"
import {
  createFileRoute,
  Link,
  Outlet,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import PendingItems from "@/components/Pending/PendingItems"

const API_BASE = `${import.meta.env.VITE_API_URL}/api/v1`

async function fetchWorklogs(params: {
  date_from?: string
  date_to?: string
}): Promise<any> {
  const token = localStorage.getItem("access_token")
  const url = new URL(`${API_BASE}/worklogs/`)
  if (params.date_from) url.searchParams.set("date_from", params.date_from)
  if (params.date_to) url.searchParams.set("date_to", params.date_to)
  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error("Failed to load worklogs")
  return res.json()
}

export const Route = createFileRoute("/_layout/worklogs")({
  component: WorklogsPage,
  head: () => ({
    meta: [{ title: "Worklogs - Payment Dashboard" }],
  }),
})

type FilterTab = "all" | "date"

function WorklogsPage() {
  const routerState = useRouterState()
  const pathname = routerState.location.pathname
  const isListPage = pathname === "/worklogs" || pathname === "/worklogs/"

  if (!isListPage) {
    return <Outlet />
  }

  return <WorklogsList />
}

function WorklogsList() {
  const navigate = useNavigate()
  const [filterTab, setFilterTab] = useState<FilterTab>("all")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [page, setPage] = useState(1)
  const pageSize = 10

  const queryParams =
    filterTab === "date" && dateFrom && dateTo
      ? {
          date_from: new Date(dateFrom).toISOString(),
          date_to: new Date(dateTo).toISOString(),
        }
      : {}
  const { data, isLoading, error } = useQuery({
    queryKey: ["worklogs", queryParams],
    queryFn: () => fetchWorklogs(queryParams),
  })

  const allData = data?.data ?? []
  const displayed = allData.slice((page - 1) * pageSize, page * pageSize)
  const totalPages = Math.ceil(allData.length / pageSize) || 1

  if (isLoading) return <PendingItems />
  if (error) {
    return (
      <div className="text-destructive py-4">
        Failed to load worklogs. Please try again.
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Worklogs</h1>
          <p className="text-muted-foreground">
            View worklogs and earnings per task
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/worklogs/payment">Process payment</Link>
        </Button>
      </div>

      <Tabs
        value={filterTab}
        onValueChange={(v) => setFilterTab(v as FilterTab)}
        className="w-full"
      >
        <TabsList>
          <TabsTrigger value="all">All worklogs</TabsTrigger>
          <TabsTrigger value="date">Date range</TabsTrigger>
        </TabsList>
        {filterTab === "date" && (
          <div className="flex flex-wrap items-end gap-4 mt-4 p-4 border rounded-md bg-muted/20">
            <div className="flex flex-col gap-2">
              <Label htmlFor="date_from">From</Label>
              <Input
                id="date_from"
                type="datetime-local"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="date_to">To</Label>
              <Input
                id="date_to"
                type="datetime-local"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          </div>
        )}
      </Tabs>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Task</TableHead>
              <TableHead>Freelancer</TableHead>
              <TableHead>Earned</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-[80px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {displayed.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={6}
                  className="h-32 text-center text-muted-foreground"
                >
                  No worklogs found.
                </TableCell>
              </TableRow>
            ) : (
              displayed.map((row: any) => {
                const worklogId = String(row.id)
                return (
                  <TableRow
                    key={worklogId}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() =>
                      navigate({
                        to: "/worklogs/$worklogId",
                        params: { worklogId },
                      })
                    }
                  >
                    <TableCell className="font-medium">{row.task_name}</TableCell>
                    <TableCell>{row.freelancer_email}</TableCell>
                    <TableCell>${row.earned.toFixed(2)}</TableCell>
                    <TableCell>{row.status}</TableCell>
                    <TableCell>{row.created_at}</TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="ghost"
                        size="sm"
                        type="button"
                        aria-label="View worklog detail"
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          navigate({
                            to: "/worklogs/$worklogId",
                            params: { worklogId },
                          })
                        }}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages} ({allData.length} entries)
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
