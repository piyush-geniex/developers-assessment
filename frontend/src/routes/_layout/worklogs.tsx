import { useQuery } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import { CalendarDays, ChevronLeft, ChevronRight, CreditCard } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { mockListFreelancers, mockListWorklogs } from "@/mock/api"
import { loadPaymentBatchDraft, savePaymentBatchDraft } from "@/mock/paymentBatchStore"

export const Route = createFileRoute("/_layout/worklogs")({
  component: Worklogs,
  head: () => ({
    meta: [
      {
        title: "Worklogs - Worklog Payments",
      },
    ],
  }),
})

type ActiveFilterTab = "date" | "freelancer"

function Worklogs() {
  const draft = useMemo(() => loadPaymentBatchDraft(), [])
  const [activeFilterTab, setActiveFilterTab] = useState<ActiveFilterTab>("date")
  const [dateStart, setDateStart] = useState<string>(draft.date_start ?? "")
  const [dateEnd, setDateEnd] = useState<string>(draft.date_end ?? "")
  const [freelancerId, setFreelancerId] = useState<string>("")

  const [page, setPage] = useState(1)
  const pageSize = 10

  const [selectedWorklogIds, setSelectedWorklogIds] = useState<Set<string>>(
    () => new Set(draft.selected_worklog_ids),
  )

  const freelancersQuery = useQuery({
    queryKey: ["mock", "freelancers"],
    queryFn: () => mockListFreelancers(),
  })

  const worklogsQuery = useQuery({
    queryKey: ["mock", "worklogs", { dateStart, dateEnd, freelancerId }],
    queryFn: () =>
      mockListWorklogs({
        date_start: dateStart || null,
        date_end: dateEnd || null,
        freelancer_id: freelancerId || null,
      }),
  })

  useEffect(() => {
    savePaymentBatchDraft({
      ...loadPaymentBatchDraft(),
      date_start: dateStart || null,
      date_end: dateEnd || null,
      selected_worklog_ids: Array.from(selectedWorklogIds),
    })
  }, [dateStart, dateEnd, selectedWorklogIds])

  useEffect(() => {
    setPage(1)
  }, [dateStart, dateEnd, freelancerId])

  const allWorklogs: any[] = worklogsQuery.data?.data ?? []
  const totalPages = Math.max(1, Math.ceil(allWorklogs.length / pageSize))
  const clampedPage = Math.min(Math.max(1, page), totalPages)
  const displayed = allWorklogs.slice((clampedPage - 1) * pageSize, clampedPage * pageSize)

  const selectedCount = selectedWorklogIds.size
  const selectedTotal = useMemo(() => {
    const selected = new Set(selectedWorklogIds)
    return allWorklogs.reduce((acc, wl) => {
      if (!selected.has(wl.id)) return acc
      return acc + (wl?.totals?.earnings_cents ?? 0)
    }, 0)
  }, [allWorklogs, selectedWorklogIds])

  const currency = allWorklogs[0]?.currency ?? "USD"
  const selectedTotalFormatted = useMemo(() => {
    const sign = selectedTotal < 0 ? "-" : ""
    const abs = Math.abs(selectedTotal)
    const dollars = Math.floor(abs / 100)
    const remainder = String(abs % 100).padStart(2, "0")
    return `${sign}${currency} ${dollars}.${remainder}`
  }, [currency, selectedTotal])

  const toggleSelected = (worklogId: string) => {
    setSelectedWorklogIds((prev) => {
      const next = new Set(prev)
      if (next.has(worklogId)) next.delete(worklogId)
      else next.add(worklogId)
      return next
    })
  }

  const selectAllDisplayed = () => {
    setSelectedWorklogIds((prev) => {
      const next = new Set(prev)
      for (const wl of displayed) next.add(wl.id)
      return next
    })
  }

  const clearSelection = () => setSelectedWorklogIds(new Set())

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Worklogs</h1>
          <p className="text-muted-foreground">
            Review logged time by task, filter by date range, then build a payment batch.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={selectAllDisplayed}
            aria-label="Select all worklogs on current page"
          >
            Select page
          </Button>
          <Button
            variant="secondary"
            onClick={clearSelection}
            aria-label="Clear selected worklogs"
          >
            Clear
          </Button>
          <Button asChild disabled={selectedCount === 0}>
            <Link
              to="/payments"
              aria-label="Review payment batch"
              className={selectedCount === 0 ? "pointer-events-none opacity-50" : ""}
            >
              <CreditCard className="mr-2 size-4" />
              Review batch ({selectedCount})
            </Link>
          </Button>
        </div>
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex gap-2">
              <Button
                variant={activeFilterTab === "date" ? "default" : "secondary"}
                onClick={() => setActiveFilterTab("date")}
                aria-label="Open date range filter"
              >
                <CalendarDays className="mr-2 size-4" />
                Date range
              </Button>
              <Button
                variant={activeFilterTab === "freelancer" ? "default" : "secondary"}
                onClick={() => setActiveFilterTab("freelancer")}
                aria-label="Open freelancer filter"
              >
                Freelancer
              </Button>
            </div>

            <div className="text-sm text-muted-foreground">
              Selected total:{" "}
              <span className="font-medium text-foreground">{selectedTotalFormatted}</span>
            </div>
          </div>

          {activeFilterTab === "date" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium" htmlFor="dateStart">
                  Start date
                </label>
                <Input
                  id="dateStart"
                  type="date"
                  value={dateStart}
                  onChange={(e) => setDateStart(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium" htmlFor="dateEnd">
                  End date
                </label>
                <Input
                  id="dateEnd"
                  type="date"
                  value={dateEnd}
                  onChange={(e) => setDateEnd(e.target.value)}
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium" htmlFor="freelancerSelect">
                  Freelancer
                </label>
                <Select
                  value={freelancerId || "all"}
                  onValueChange={(v) => setFreelancerId(v === "all" ? "" : v)}
                >
                  <SelectTrigger id="freelancerSelect">
                    <SelectValue placeholder="All freelancers" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All freelancers</SelectItem>
                    {(freelancersQuery.data?.data ?? []).map((f: any) => (
                      <SelectItem key={f.id} value={f.id}>
                        {f.full_name} ({f.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>
      </Card>

      <Card className="p-0 overflow-hidden">
        {worklogsQuery.isLoading ? (
          <div className="p-4">
            <div className="flex flex-col gap-3">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
        ) : worklogsQuery.isError ? (
          <div className="p-4 text-sm text-destructive">
            Failed to load worklogs. Please try again.
          </div>
        ) : allWorklogs.length === 0 ? (
          <div className="p-10 text-center">
            <div className="text-lg font-semibold">No worklogs match your filters</div>
            <div className="text-sm text-muted-foreground">Try widening the date range or clearing filters.</div>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40">
                <tr className="text-left">
                  <th className="p-3 w-[48px]">
                    <span className="sr-only">Select</span>
                  </th>
                  <th className="p-3">Task</th>
                  <th className="p-3">Freelancer</th>
                  <th className="p-3">Minutes</th>
                  <th className="p-3">Earnings</th>
                  <th className="p-3">Range (UTC)</th>
                  <th className="p-3 w-[120px]">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {displayed.map((wl) => {
                  const isSelected = selectedWorklogIds.has(wl.id)
                  return (
                    <tr key={wl.id} className="border-t">
                      <td className="p-3 align-middle">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleSelected(wl.id)}
                          aria-label={isSelected ? "Unselect worklog" : "Select worklog"}
                        />
                      </td>
                      <td className="p-3 align-middle">
                        <div className="font-medium">{wl.task_name}</div>
                        <div className="font-mono text-xs text-muted-foreground">{wl.id}</div>
                      </td>
                      <td className="p-3 align-middle">
                        <div className="font-medium">{wl.freelancer?.full_name ?? "Unknown"}</div>
                        <div className="text-xs text-muted-foreground">{wl.freelancer?.email ?? wl.freelancer_id}</div>
                      </td>
                      <td className="p-3 align-middle">{wl.totals?.minutes ?? 0}</td>
                      <td className="p-3 align-middle">
                        {wl.totals?.earnings_formatted ?? `${wl.currency} 0.00`}
                      </td>
                      <td className="p-3 align-middle font-mono text-xs text-muted-foreground">
                        <div>{wl.date_range?.min_started_at ?? "-"}</div>
                        <div>{wl.date_range?.max_ended_at ?? "-"}</div>
                      </td>
                      <td className="p-3 align-middle">
                        <Button asChild variant="secondary" size="sm">
                          <Link
                            to="/worklogs/$worklogId"
                            params={{ worklogId: wl.id }}
                            aria-label="View worklog details"
                          >
                            View
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {allWorklogs.length > 0 ? (
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm text-muted-foreground">
            Page <span className="font-medium text-foreground">{clampedPage}</span> of{" "}
            <span className="font-medium text-foreground">{totalPages}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={clampedPage <= 1}
              aria-label="Go to previous page"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={clampedPage >= totalPages}
              aria-label="Go to next page"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

