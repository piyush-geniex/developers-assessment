import { type ColumnDef } from "@tanstack/react-table"
import { createFileRoute, Link } from "@tanstack/react-router"
import axios from "axios"
import { ArrowRight, CalendarDays, ClipboardList, Filter, X } from "lucide-react"
import { useEffect, useState } from "react"

import { DataTable } from "@/components/Common/DataTable"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export const Route = createFileRoute("/_layout/worklogs/")({
  component: WorkLogs,
  head: () => ({
    meta: [{ title: "WorkLogs" }],
  }),
})

type ActiveFilter = "status" | "freelancer" | null

const STATUS_OPTIONS = ["all", "pending", "paid"] as const
type StatusOption = (typeof STATUS_OPTIONS)[number]

function WorkLogs() {
  const [worklogs, setWorklogs] = useState<any[]>([])
  const [freelancers, setFreelancers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [appliedDateFrom, setAppliedDateFrom] = useState("")
  const [appliedDateTo, setAppliedDateTo] = useState("")

  const [activeFilter, setActiveFilter] = useState<ActiveFilter>(null)
  const [selectedStatus, setSelectedStatus] = useState<StatusOption>("all")
  const [selectedFreelancer, setSelectedFreelancer] = useState("all")

  const token = localStorage.getItem("access_token") || ""

  const fetchWorklogs = async (df: string, dt: string) => {
    try {
      setLoading(true)
      setError(null)
      let url = `${import.meta.env.VITE_API_URL}/api/v1/worklog/`
      const params: string[] = []
      if (df) params.push(`date_from=${df}`)
      if (dt) params.push(`date_to=${dt}`)
      if (params.length) url += `?${params.join("&")}`

      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setWorklogs(res.data.data ?? [])
    } catch {
      setError("Failed to load worklogs.")
    } finally {
      setLoading(false)
    }
  }

  const fetchFreelancers = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/v1/worklog/freelancers`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setFreelancers(res.data ?? [])
    } catch {
      // non-critical
    }
  }

  useEffect(() => {
    fetchWorklogs("", "")
    fetchFreelancers()
  }, [])

  const handleApplyFilter = () => {
    setAppliedDateFrom(dateFrom)
    setAppliedDateTo(dateTo)
    fetchWorklogs(dateFrom, dateTo)
  }

  const handleClearDates = () => {
    setDateFrom("")
    setDateTo("")
    setAppliedDateFrom("")
    setAppliedDateTo("")
    fetchWorklogs("", "")
  }

  const toggleFilter = (filter: ActiveFilter) => {
    setActiveFilter((prev) => (prev === filter ? null : filter))
  }

  const filtered = worklogs.filter((wl) => {
    if (activeFilter === "status" && selectedStatus !== "all") {
      if (wl.status !== selectedStatus) return false
    }
    if (activeFilter === "freelancer" && selectedFreelancer !== "all") {
      if (wl.freelancer_id !== selectedFreelancer) return false
    }
    return true
  })

  const columns: ColumnDef<any>[] = [
    {
      accessorKey: "task_title",
      header: "Task",
      cell: ({ row }) => (
        <span className="font-medium">{row.original.task_title || "—"}</span>
      ),
    },
    {
      accessorKey: "freelancer_name",
      header: "Freelancer",
      cell: ({ row }) => row.original.freelancer_name || "—",
    },
    {
      accessorKey: "total_hrs",
      header: "Total Hours",
      cell: ({ row }) => (
        <span className="font-mono">{(Number(row.original.total_hrs) || 0).toFixed(2)}</span>
      ),
    },
    {
      accessorKey: "earned_amt",
      header: "Earned Amount",
      cell: ({ row }) => (
        <span className="font-mono font-medium">
          ${(Number(row.original.earned_amt) || 0).toFixed(2)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge
          variant="outline"
          className={
            row.original.status === "paid"
              ? "border-green-500 text-green-600 dark:text-green-400"
              : "border-amber-500 text-amber-600 dark:text-amber-400"
          }
        >
          {row.original.status}
        </Badge>
      ),
    },
    {
      id: "work_period",
      header: "Work Period",
      cell: ({ row }) => {
        const from = row.original.entry_date_from
        const to = row.original.entry_date_to
        if (!from) return <span className="text-muted-foreground text-sm">—</span>
        return (
          <span className="text-muted-foreground text-sm">
            {from === to ? from : `${from} → ${to}`}
          </span>
        )
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <Link
          to="/worklogs/$worklogId"
          params={{ worklogId: row.original.id }}
          className="flex items-center gap-1 text-primary hover:underline cursor-pointer text-sm"
        >
          View <ArrowRight className="h-3 w-3" />
        </Link>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">WorkLogs</h1>
          <p className="text-sm text-muted-foreground mt-1">Review freelancer work and earnings</p>
        </div>
        <Button asChild className="cursor-pointer gap-2">
          <Link to="/payments">
            Initiate Payment <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <Card className="shadow-none">
        <CardHeader className="pb-0">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-sm">Date Range</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="date-from" className="text-xs text-muted-foreground">From</Label>
              <Input
                id="date-from"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-40 h-9"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="date-to" className="text-xs text-muted-foreground">To</Label>
              <Input
                id="date-to"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-40 h-9"
              />
            </div>
            <Button
              onClick={handleApplyFilter}
              disabled={!dateFrom || !dateTo}
              size="sm"
              className="cursor-pointer"
            >
              Apply
            </Button>
            {(appliedDateFrom || appliedDateTo) && (
              <Button variant="ghost" size="sm" onClick={handleClearDates} className="cursor-pointer gap-1 text-muted-foreground">
                <X className="h-3 w-3" /> Clear
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-start gap-3">
        <div className="flex flex-col gap-2">
          <button
            onClick={() => toggleFilter("status")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-all cursor-pointer ${
              activeFilter === "status"
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-card border-border hover:bg-muted hover:border-muted-foreground/20"
            }`}
            aria-label="Toggle status filter"
          >
            <Filter className="h-3.5 w-3.5" />
            Status {activeFilter === "status" ? "▲" : "▼"}
          </button>
          {activeFilter === "status" && (
            <div className="flex flex-col border rounded-lg bg-card shadow-md overflow-hidden w-36 animate-in fade-in slide-in-from-top-1 duration-200">
              {STATUS_OPTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedStatus(s)}
                  className={`px-3 py-2.5 text-sm text-left transition-colors cursor-pointer ${
                    selectedStatus === s
                      ? "bg-primary/10 text-primary font-medium border-l-2 border-l-primary"
                      : "hover:bg-muted border-l-2 border-l-transparent"
                  }`}
                  aria-label={`Filter by status: ${s}`}
                >
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={() => toggleFilter("freelancer")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium transition-all cursor-pointer ${
              activeFilter === "freelancer"
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "bg-card border-border hover:bg-muted hover:border-muted-foreground/20"
            }`}
            aria-label="Toggle freelancer filter"
          >
            <Filter className="h-3.5 w-3.5" />
            Freelancer {activeFilter === "freelancer" ? "▲" : "▼"}
          </button>
          {activeFilter === "freelancer" && (
            <div className="flex flex-col border rounded-lg bg-card shadow-md overflow-hidden w-48 animate-in fade-in slide-in-from-top-1 duration-200">
              <button
                onClick={() => setSelectedFreelancer("all")}
                className={`px-3 py-2.5 text-sm text-left transition-colors cursor-pointer ${
                  selectedFreelancer === "all"
                    ? "bg-primary/10 text-primary font-medium border-l-2 border-l-primary"
                    : "hover:bg-muted border-l-2 border-l-transparent"
                }`}
                aria-label="Show all freelancers"
              >
                All Freelancers
              </button>
              {freelancers.map((fl: any) => (
                <button
                  key={fl.id}
                  onClick={() => setSelectedFreelancer(fl.id)}
                  className={`px-3 py-2.5 text-sm text-left transition-colors cursor-pointer ${
                    selectedFreelancer === fl.id
                      ? "bg-primary/10 text-primary font-medium border-l-2 border-l-primary"
                      : "hover:bg-muted border-l-2 border-l-transparent"
                  }`}
                  aria-label={`Filter by freelancer: ${fl.name}`}
                >
                  {fl.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col gap-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <Card className="border-destructive/30 bg-destructive/5 shadow-none">
          <CardContent className="text-destructive text-sm py-0">
            {error}
          </CardContent>
        </Card>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-16">
          <div className="rounded-full bg-muted p-5 mb-4">
            <ClipboardList className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold">No worklogs found</h3>
          <p className="text-muted-foreground text-sm mt-1">Try adjusting the date range or filters</p>
        </div>
      ) : (
        <Card className="shadow-none overflow-hidden py-0">
          <CardContent className="p-0">
            <DataTable columns={columns} data={filtered} />
          </CardContent>
        </Card>
      )}
    </div>
  )
}
