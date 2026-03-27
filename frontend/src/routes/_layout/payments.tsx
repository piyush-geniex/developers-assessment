import { type ColumnDef } from "@tanstack/react-table"
import { createFileRoute } from "@tanstack/react-router"
import axios from "axios"
import { CheckCircle, CreditCard, History } from "lucide-react"
import { useEffect, useState } from "react"

import { DataTable } from "@/components/Common/DataTable"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type PaymentSearch = {
  date_from?: string
  date_to?: string
}

export const Route = createFileRoute("/_layout/payments")({
  component: Payments,
  validateSearch: (search: Record<string, unknown>): PaymentSearch => ({
    date_from: typeof search.date_from === "string" ? search.date_from : undefined,
    date_to: typeof search.date_to === "string" ? search.date_to : undefined,
  }),
  head: () => ({
    meta: [{ title: "Payments" }],
  }),
})

type Step = "form" | "preview" | "confirmed"

const STEPS = [
  { key: "form", label: "Select Range" },
  { key: "preview", label: "Review & Exclude" },
  { key: "confirmed", label: "Confirmed" },
] as const

const STEP_ORDER: Step[] = ["form", "preview", "confirmed"]

function StepIndicator({ current, onStepClick }: { current: Step; onStepClick: (s: Step) => void }) {
  const currentIdx = STEP_ORDER.indexOf(current)
  return (
    <div className="flex items-center gap-1 mb-6">
      {STEPS.map((s, i) => {
        const isPast = i < currentIdx
        const isCurrent = s.key === current
        return (
          <div key={s.key} className="flex items-center gap-1">
            <button
              onClick={() => isPast && onStepClick(s.key as Step)}
              disabled={!isPast}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                isCurrent
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : isPast
                  ? "bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer"
                  : "bg-muted text-muted-foreground cursor-default"
              }`}
              aria-label={`Step ${i + 1}: ${s.label}`}
            >
              <span className={`flex items-center justify-center h-5 w-5 rounded-full text-xs ${
                isCurrent
                  ? "bg-primary-foreground/20"
                  : isPast
                  ? "bg-primary/20"
                  : "bg-muted-foreground/20"
              }`}>
                {isPast ? "✓" : i + 1}
              </span>
              <span>{s.label}</span>
            </button>
            {i < STEPS.length - 1 && (
              <div className={`w-8 h-px mx-1 ${i < currentIdx ? "bg-primary/40" : "bg-border"}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

function Payments() {
  const search = Route.useSearch()
  const [step, setStep] = useState<Step>("form")
  const [dateFrom, setDateFrom] = useState(search.date_from ?? "")
  const [dateTo, setDateTo] = useState(search.date_to ?? "")
  const [preview, setPreview] = useState<any>(null)
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set())
  const [autoTriggered, setAutoTriggered] = useState(false)
  const [confirmed, setConfirmed] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [paymentHistory, setPaymentHistory] = useState<any[]>([])
  const [historyLoading, setHistoryLoading] = useState(true)

  const token = localStorage.getItem("access_token") || ""

  const fetchHistory = async () => {
    try {
      setHistoryLoading(true)
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/v1/worklog/payments`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      setPaymentHistory(res.data.data ?? [])
    } catch {
      // non-critical
    } finally {
      setHistoryLoading(false)
    }
  }

  useEffect(() => {
    fetchHistory()
  }, [])

  useEffect(() => {
    if (search.date_from && search.date_to && !autoTriggered) {
      setAutoTriggered(true)
      handlePreview()
    }
  }, [search.date_from, search.date_to])

  const handlePreview = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/v1/worklog/payment/preview`,
        { date_from: dateFrom, date_to: dateTo, excluded_worklog_ids: [] },
        { headers: { Authorization: `Bearer ${token}` } },
      )
      setPreview(res.data)
      setExcludedIds(new Set())
      setStep("preview")
    } catch (e: any) {
      setError(e?.response?.data?.detail ?? "Failed to load preview.")
    } finally {
      setLoading(false)
    }
  }

  const toggleExclude = (id: string) => {
    setExcludedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const selectedWorklogs = (preview?.worklogs ?? []).filter(
    (wl: any) => !excludedIds.has(wl.id),
  )
  const liveTotal = selectedWorklogs
    .reduce((sum: number, wl: any) => sum + Number(wl.earned_amt), 0)
    .toFixed(2)

  const handleConfirm = async () => {
    try {
      setConfirming(true)
      setError(null)
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/v1/worklog/payment/confirm`,
        {
          date_from: dateFrom,
          date_to: dateTo,
          excluded_worklog_ids: Array.from(excludedIds),
        },
        { headers: { Authorization: `Bearer ${token}` } },
      )
      setConfirmed(res.data)
      setStep("confirmed")
      fetchHistory()
    } catch (e: any) {
      setError(e?.response?.data?.detail ?? "Payment failed.")
    } finally {
      setConfirming(false)
      setShowConfirmDialog(false)
    }
  }

  const handleReset = () => {
    setStep("form")
    setDateFrom("")
    setDateTo("")
    setPreview(null)
    setExcludedIds(new Set())
    setConfirmed(null)
    setError(null)
  }

  const previewColumns: ColumnDef<any>[] = [
    {
      id: "select",
      header: () => <span className="text-muted-foreground text-xs">Include</span>,
      cell: ({ row }) => (
        <input
          type="checkbox"
          checked={!excludedIds.has(row.original.id)}
          onChange={() => toggleExclude(row.original.id)}
          className="cursor-pointer h-4 w-4"
          aria-label={`Include worklog for ${row.original.freelancer_name}`}
        />
      ),
    },
    {
      accessorKey: "freelancer_name",
      header: "Freelancer",
      cell: ({ row }) => row.original.freelancer_name || "—",
    },
    {
      accessorKey: "task_title",
      header: "Task",
      cell: ({ row }) => row.original.task_title || "—",
    },
    {
      accessorKey: "total_hrs",
      header: "Hours",
      cell: ({ row }) => (
        <span className="font-mono">{(Number(row.original.total_hrs) || 0).toFixed(2)}</span>
      ),
    },
    {
      accessorKey: "earned_amt",
      header: "Amount",
      cell: ({ row }) => (
        <span className="font-mono font-medium">
          ${(Number(row.original.earned_amt) || 0).toFixed(2)}
        </span>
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

  const historyColumns: ColumnDef<any>[] = [
    {
      accessorKey: "id",
      header: "Payment ID",
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">{row.original.id}</span>
      ),
    },
    {
      accessorKey: "date_from",
      header: "Date From",
      cell: ({ row }) => (
        <span className="text-sm">{row.original.date_from}</span>
      ),
    },
    {
      accessorKey: "date_to",
      header: "Date To",
      cell: ({ row }) => (
        <span className="text-sm">{row.original.date_to}</span>
      ),
    },
    {
      accessorKey: "total_amt",
      header: "Total Amount",
      cell: ({ row }) => (
        <span className="font-mono font-medium">
          ${(Number(row.original.total_amt) || 0).toFixed(2)}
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
            row.original.status === "confirmed"
              ? "border-green-500 text-green-600 dark:text-green-400"
              : row.original.status === "pending"
              ? "border-amber-500 text-amber-600 dark:text-amber-400"
              : "border-red-500 text-red-600 dark:text-red-400"
          }
        >
          {row.original.status}
        </Badge>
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

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Payments</h1>
        <p className="text-sm text-muted-foreground mt-1">Process payment batches for freelancers</p>
      </div>

      <StepIndicator current={step} onStepClick={setStep} />

      {error && (
        <Card className="border-destructive/30 bg-destructive/5 shadow-none">
          <CardContent className="text-destructive text-sm py-0">
            {error}
          </CardContent>
        </Card>
      )}

      {step === "form" && (
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-base">Select Date Range</CardTitle>
            <CardDescription>Choose the period for eligible worklogs</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pay-date-from" className="text-xs text-muted-foreground">
                Date From <span className="text-destructive">*</span>
              </Label>
              <Input
                id="pay-date-from"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="h-9"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="pay-date-to" className="text-xs text-muted-foreground">
                Date To <span className="text-destructive">*</span>
              </Label>
              <Input
                id="pay-date-to"
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="h-9"
              />
            </div>
            <Button
              onClick={handlePreview}
              disabled={!dateFrom || !dateTo || loading}
              className="cursor-pointer mt-2"
            >
              {loading ? "Loading…" : "Preview Eligible WorkLogs →"}
            </Button>
          </CardContent>
        </Card>
      )}

      {step === "preview" && preview && (
        <div className="flex flex-col gap-4">
          <Card className="shadow-none bg-primary/5 border-primary/20">
            <CardContent className="py-0">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">{selectedWorklogs.length}</span> worklog
                  {selectedWorklogs.length !== 1 ? "s" : ""} selected
                </span>
                <span className="font-mono font-bold text-xl text-primary">Total: ${liveTotal}</span>
              </div>
            </CardContent>
          </Card>

          {preview.worklogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-16">
              <div className="rounded-full bg-muted p-5 mb-4">
                <CreditCard className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold">No eligible worklogs</h3>
              <p className="text-muted-foreground text-sm mt-1">No pending worklogs found in this date range</p>
            </div>
          ) : (
            <Card className="shadow-none overflow-hidden py-0">
              <CardContent className="p-0">
                <DataTable columns={previewColumns} data={preview.worklogs} />
              </CardContent>
            </Card>
          )}

          <div className="flex justify-end">
            <Button
              onClick={() => setShowConfirmDialog(true)}
              disabled={selectedWorklogs.length === 0 || confirming}
              className="cursor-pointer"
            >
              Confirm Payment ${liveTotal}
            </Button>
          </div>
        </div>
      )}

      {step === "confirmed" && confirmed && (
        <div className="flex justify-center">
          <div className="relative max-w-lg w-full rounded-2xl border border-green-500/20 bg-gradient-to-b from-green-500/5 to-transparent p-px">
            <div className="rounded-2xl bg-card p-8 flex flex-col items-center gap-6 text-center">
              <div className="rounded-full bg-green-500/15 p-4 ring-1 ring-green-500/20">
                <CheckCircle className="h-12 w-12 text-green-500" />
              </div>
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Payment Confirmed</h2>
                <p className="text-sm text-muted-foreground mt-1">Your payment has been successfully processed</p>
              </div>
              <div className="w-full rounded-xl border bg-muted/30 p-5 text-left space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Payment ID</span>
                  <span className="font-mono text-xs text-foreground bg-muted px-2 py-1 rounded">{confirmed.id}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Date Range</span>
                  <span className="text-sm font-medium text-foreground">
                    {confirmed.date_from} → {confirmed.date_to}
                  </span>
                </div>
                <div className="border-t border-border pt-3 flex justify-between items-baseline">
                  <span className="text-sm font-medium text-green-500">Total</span>
                  <span className="font-mono font-bold text-2xl text-green-500">
                    ${(Number(confirmed.total_amt) || 0).toFixed(2)}
                  </span>
                </div>
              </div>
              <Button onClick={handleReset} variant="outline" className="cursor-pointer w-full h-11 rounded-xl">
                Start New Payment
              </Button>
            </div>
          </div>
        </div>
      )}

      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Payment</DialogTitle>
            <DialogDescription>
              This will mark{" "}
              <span className="font-semibold">{selectedWorklogs.length} worklog{selectedWorklogs.length !== 1 ? "s" : ""}</span>{" "}
              as paid and create a payment of{" "}
              <span className="font-mono font-semibold">${liveTotal}</span>.
              This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowConfirmDialog(false)}
              disabled={confirming}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={confirming} className="cursor-pointer">
              {confirming ? "Processing…" : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Card className="shadow-none overflow-hidden py-0">
        <CardHeader className="py-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-base">Payment History</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {historyLoading ? (
            <div className="flex flex-col gap-2 px-6 pb-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-12 bg-muted animate-pulse rounded-lg" />
              ))}
            </div>
          ) : paymentHistory.length === 0 ? (
            <p className="text-muted-foreground text-sm px-6 pb-6">No payments yet.</p>
          ) : (
            <DataTable columns={historyColumns} data={paymentHistory} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
