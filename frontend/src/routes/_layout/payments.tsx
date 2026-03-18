import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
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
import PendingItems from "@/components/Pending/PendingItems"
import useAuth from "@/hooks/useAuth"
import useCustomToast from "@/hooks/useCustomToast"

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

async function confirmPayment(worklogIds: string[]): Promise<any> {
  const token = localStorage.getItem("access_token")
  const res = await fetch(`${API_V1}/payments/confirm`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ worklog_ids: worklogIds }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || "Failed to confirm payment")
  }
  return res.json()
}

export const Route = createFileRoute("/_layout/payments")({
  component: PaymentsPage,
  head: () => ({
    meta: [{ title: "Payments - FastAPI Cloud" }],
  }),
})

function PaymentsContent() {
  const { user: currentUser } = useAuth()
  const { showSuccessToast, showErrorToast } = useCustomToast()
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set())

  const params: any = { skip: 0, limit: 1000, remittance_status: "UNREMITTED" }
  if (dateFrom) params.date_from = dateFrom
  if (dateTo) params.date_to = dateTo

  const { data } = useSuspenseQuery({
    queryKey: ["worklogs", "payments", params],
    queryFn: () => fetchWorklogs(params),
  })

  const eligible = (data?.data ?? []).filter((wl: any) => !excludedIds.has(wl.id))
  const totalAmount = eligible.reduce((sum: number, wl: any) => sum + wl.amount, 0)

  const queryClient = useQueryClient()
  const confirmMutation = useMutation({
    mutationFn: () => confirmPayment(eligible.map((wl: any) => wl.id)),
    onSuccess: () => {
      showSuccessToast("Payment confirmed")
      setStep(1)
      setDateFrom("")
      setDateTo("")
      setExcludedIds(new Set())
    },
    onError: (err: Error) => showErrorToast(err.message),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["worklogs"] })
    },
  })

  if (currentUser && !currentUser.is_superuser) {
    return (
      <p className="text-muted-foreground">You need admin access to process payments.</p>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Prepare payment</h1>
        <p className="text-muted-foreground">
          Select date range, exclude worklogs or freelancers, then confirm.
        </p>
      </div>

      {step === 1 && (
        <div className="flex flex-col gap-4 max-w-md">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium">Date from</label>
            <input
              type="date"
              className="border rounded px-2 py-1 text-sm"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium">Date to</label>
            <input
              type="date"
              className="border rounded px-2 py-1 text-sm"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
          <Button onClick={() => setStep(2)}>Show eligible worklogs</Button>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">
            Uncheck worklogs to exclude from this payment batch. Total selected: {eligible.length}{" "}
            worklogs, amount: {totalAmount.toFixed(2)}
          </p>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Include</TableHead>
                <TableHead>Task</TableHead>
                <TableHead>Owner ID</TableHead>
                <TableHead>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data?.data ?? []).map((wl: any) => (
                <TableRow key={wl.id}>
                  <TableCell>
                    <input
                      type="checkbox"
                      checked={!excludedIds.has(wl.id)}
                      onChange={(e) => {
                        setExcludedIds((prev) => {
                          const next = new Set(prev)
                          if (e.target.checked) next.delete(wl.id)
                          else next.add(wl.id)
                          return next
                        })
                      }}
                      aria-label={`Include worklog ${wl.task_name} in payment`}
                    />
                  </TableCell>
                  <TableCell>{wl.task_name}</TableCell>
                  <TableCell className="font-mono text-xs">{wl.owner_id}</TableCell>
                  <TableCell>{wl.amount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {eligible.length === 0 && (
            <p className="text-muted-foreground">No worklogs selected. Exclude fewer or change date range.</p>
          )}
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button onClick={() => setStep(3)} disabled={eligible.length === 0}>
              Review and confirm
            </Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="flex flex-col gap-4">
          <div className="rounded-lg border p-4">
            <h3 className="font-semibold mb-2">Review</h3>
            <p>Worklogs to pay: {eligible.length}</p>
            <p>Total amount: {totalAmount.toFixed(2)}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setStep(2)}>
              Back
            </Button>
            <Button
              onClick={() => confirmMutation.mutate()}
              disabled={confirmMutation.isPending}
            >
              {confirmMutation.isPending ? "Processing..." : "Confirm payment"}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function PaymentsPage() {
  return (
    <Suspense fallback={<PendingItems />}>
      <PaymentsContent />
    </Suspense>
  )
}
