import { createFileRoute } from "@tanstack/react-router"
import { useQuery } from "@tanstack/react-query"
import { useState } from "react"
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Calendar, Eye, DollarSign, Loader2, CheckCircle } from "lucide-react"
import { toast } from "sonner"

import { mockWorklogs, type Worklog } from "@/lib/mock-data"

export const Route = createFileRoute("/_layout/")({
  component: Dashboard,
  head: () => ({
    meta: [
      {
        title: "Dashboard - FastAPI Cloud",
      },
    ],
  }),
})

function Dashboard() {
  const [fromDate, setFromDate] = useState("")
  const [toDate, setToDate] = useState("")
  const [selectedWorklog, setSelectedWorklog] = useState<Worklog | null>(null)
  const [showReview, setShowReview] = useState(false)
  const [excludedIds, setExcludedIds] = useState<string[]>([])

  // Mock API call
  const { data: worklogs = [], isLoading } = useQuery({
    queryKey: ["worklogs", fromDate, toDate],
    queryFn: async () => {
      await new Promise((resolve) => setTimeout(resolve, 600))

      // If no dates are selected → show everything (scalable)
      if (!fromDate || !toDate) {
        return mockWorklogs
      }

      return mockWorklogs.filter((wl) => {
        return wl.periodStart >= fromDate && wl.periodEnd <= toDate
      })
    },
  })

  const columns: ColumnDef<Worklog>[] = [
    { accessorKey: "taskId", header: "Task ID" },
    { accessorKey: "taskTitle", header: "Task Title" },
    { accessorKey: "freelancerName", header: "Freelancer" },
    { accessorKey: "totalHours", header: "Hours", cell: (info) => info.getValue<number>().toFixed(1) },
    {
      accessorKey: "totalEarnings",
      header: "Total Earnings",
      cell: (info) => `$${info.getValue<number>().toLocaleString()}`,
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setSelectedWorklog(row.original)}
        >
          <Eye className="mr-2 h-4 w-4" />
          View Entries
        </Button>
      ),
    },
  ]

  const table = useReactTable({
    data: worklogs,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  // Worklogs that are not excluded (for review)
  const reviewWorklogs = worklogs.filter((wl) => !excludedIds.includes(wl.id))

  const handleConfirmPayment = () => {
    toast.success("Payment batch processed successfully!", {
      description: `$${reviewWorklogs.reduce((sum, wl) => sum + wl.totalEarnings, 0).toLocaleString()} paid to freelancers.`,
    })
    setShowReview(false)
    setExcludedIds([])
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">WorkLog Payment Dashboard</h1>
          <p className="text-muted-foreground">Review freelancer time logs and process payments</p>
        </div>
        <Button className="gap-2" onClick={() => setShowReview(true)}>
          <DollarSign className="h-4 w-4" />
          Create Payment Batch
        </Button>
      </div>

      {/* Date Range Filter */}
      <div className="flex items-end gap-4 border-b pb-6">
        <div className="grid gap-2">
          <label className="text-sm font-medium">From</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm dark:accent-white dark:[color-scheme:dark] dark:text-white"
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">To</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm dark:accent-white dark:[color-scheme:dark] dark:text-white"
          />
        </div>
        <Button 
          className="gap-2"
          variant="outline"
          onClick={() => {
            setFromDate("")
            setToDate("")
          }}
        >
          <Calendar className="h-4 w-4" />
          Reset Filter
        </Button>
      </div>

      {/* Worklogs Table */}
      <div className="rounded-md border">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : (
          <table className="w-full">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id} className="border-b bg-muted/50">
                  {headerGroup.headers.map((header) => (
                    <th key={header.id} className="px-6 py-4 text-left text-sm font-medium">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="border-b hover:bg-muted/50">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-6 py-4 text-sm">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Drill-down Modal (Requirement 2) */}
      <Dialog open={!!selectedWorklog} onOpenChange={() => setSelectedWorklog(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-4">
          <DialogHeader>
            <DialogTitle className="mt-5">
              {selectedWorklog?.taskTitle} ({selectedWorklog?.freelancerName})
            </DialogTitle>
          </DialogHeader>
          {selectedWorklog && (
            <div className="space-y-4 py-4">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left py-3 px-4">Date</th>
                    <th className="text-left py-3 px-4">Hours</th>
                    <th className="text-left py-3 px-4">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedWorklog.timeEntries.map((entry) => (
                    <tr key={entry.id} className="border-b">
                      <td className="py-3 px-4">{entry.date}</td>
                      <td className="py-3 px-4 font-medium">{entry.hours}</td>
                      <td className="py-3 px-4">{entry.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="flex justify-between text-sm font-medium border-t pt-4">
                <div>Total hours: <span className="text-foreground">{selectedWorklog.totalHours}</span></div>
                <div>Total earnings: <span className="text-foreground">${selectedWorklog.totalEarnings}</span></div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Payment Review Modal (Requirements 4 + 5) */}
      <Dialog open={showReview} onOpenChange={setShowReview}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Review Payment Batch
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left py-3 px-4">Task Title</th>
                  <th className="text-left py-3 px-4">Freelancer</th>
                  <th className="text-right py-3 px-4">Earnings</th>
                  <th className="w-24"></th>
                </tr>
              </thead>
              <tbody>
                {reviewWorklogs.map((wl) => (
                  <tr key={wl.id} className="border-b">
                    <td className="py-3 px-4">{wl.taskTitle}</td>
                    <td className="py-3 px-4">{wl.freelancerName}</td>
                    <td className="py-3 px-4 text-right font-medium">${wl.totalEarnings}</td>
                    <td>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setExcludedIds((prev) => [...prev, wl.id])}
                      >
                        Exclude
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="rounded-lg bg-muted p-4 text-lg font-semibold flex justify-between">
              <span>Total to be paid</span>
              <span>${reviewWorklogs.reduce((sum, wl) => sum + wl.totalEarnings, 0).toLocaleString()}</span>
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowReview(false)}>
                Cancel
              </Button>
              <Button onClick={handleConfirmPayment}>
                Confirm & Process Payment
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}