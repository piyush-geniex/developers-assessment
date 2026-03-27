import { type ColumnDef } from "@tanstack/react-table"
import { createFileRoute, Link } from "@tanstack/react-router"
import axios from "axios"
import { ArrowLeft, Clock, CreditCard, DollarSign, User } from "lucide-react"
import { useEffect, useState } from "react"

import { DataTable } from "@/components/Common/DataTable"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export const Route = createFileRoute("/_layout/worklogs/$worklogId")({
  component: WorkLogDetail,
  head: () => ({
    meta: [{ title: "WorkLog Detail" }],
  }),
})

function WorkLogDetail() {
  const { worklogId } = Route.useParams()
  const [worklog, setWorklog] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const token = localStorage.getItem("access_token") || ""

  useEffect(() => {
    const fetchWorklog = async () => {
      try {
        setLoading(true)
        setError(null)
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/v1/worklog/${worklogId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        setWorklog(res.data)
      } catch {
        setError("Failed to load worklog.")
      } finally {
        setLoading(false)
      }
    }
    fetchWorklog()
  }, [worklogId])

  const entryColumns: ColumnDef<any>[] = [
    {
      accessorKey: "description",
      header: "Description",
      cell: ({ row }) => <span>{row.original.description}</span>,
    },
    {
      accessorKey: "hours",
      header: "Hours",
      cell: ({ row }) => (
        <span className="font-mono">{(Number(row.original.hours) || 0).toFixed(2)}</span>
      ),
    },
    {
      accessorKey: "entry_date",
      header: "Date",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">{row.original.entry_date}</span>
      ),
    },
    {
      accessorKey: "created_at",
      header: "Created At",
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">{row.original.created_at}</span>
      ),
    },
  ]

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-8 w-48 bg-muted animate-pulse rounded-md" />
        <div className="h-40 bg-muted animate-pulse rounded-lg" />
        <div className="flex flex-col gap-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-12 bg-muted animate-pulse rounded-md" />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-destructive text-sm p-4 border border-destructive/30 rounded-md bg-destructive/5">
        {error}
      </div>
    )
  }

  if (!worklog) return null

  const totalHrs = (Number(worklog.total_hrs) || 0).toFixed(2)
  const earnedAmt = (Number(worklog.earned_amt) || 0).toFixed(2)
  const hourlyRate = (Number(worklog.freelancer?.hourly_rate) || 0).toFixed(2)

  const entryDates = (worklog.entries ?? [])
    .map((e: any) => e.entry_date)
    .filter(Boolean)
    .sort()
  const dateFrom = entryDates[0] ?? ""
  const dateTo = entryDates[entryDates.length - 1] ?? ""

  return (
    <div className="flex flex-col gap-6">
      <Link
        to="/worklogs"
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit cursor-pointer group"
      >
        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
        Back to WorkLogs
      </Link>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">WorkLog Detail</CardTitle>
            <Badge
              variant="outline"
              className={
                worklog.status === "paid"
                  ? "border-green-500/50 bg-green-500/10 text-green-600 dark:text-green-400"
                  : "border-amber-500/50 bg-amber-500/10 text-amber-600 dark:text-amber-400"
              }
            >
              {worklog.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Task</span>
              <span className="font-medium">{worklog.task?.title ?? "—"}</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium flex items-center gap-1">
                <User className="h-3 w-3" /> Freelancer
              </span>
              <span className="font-medium">{worklog.freelancer?.name ?? "—"}</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium flex items-center gap-1">
                <DollarSign className="h-3 w-3" /> Hourly Rate
              </span>
              <span className="font-mono font-medium">${hourlyRate}/hr</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium flex items-center gap-1">
                <Clock className="h-3 w-3" /> Total Hours
              </span>
              <span className="font-mono font-semibold text-lg">{totalHrs} hrs</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Earned Amount</span>
              <span className="font-mono font-bold text-lg text-primary">${earnedAmt}</span>
            </div>
          </div>
          {worklog.status === "pending" && dateFrom && (
            <div className="mt-4 pt-4 border-t">
              <Button asChild className="cursor-pointer gap-2">
                <Link
                  to="/payments"
                  search={{ date_from: dateFrom, date_to: dateTo }}
                >
                  <CreditCard className="h-4 w-4" />
                  Initiate Payment
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-none overflow-hidden py-0">
        <CardHeader className="py-4">
          <CardTitle className="text-base">Time Entries</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {worklog.entries?.length === 0 ? (
            <p className="text-muted-foreground text-sm px-6 pb-6">No time entries recorded.</p>
          ) : (
            <DataTable columns={entryColumns} data={worklog.entries ?? []} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
