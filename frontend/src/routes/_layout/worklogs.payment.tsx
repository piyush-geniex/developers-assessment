import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createFileRoute, Link } from "@tanstack/react-router"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import PendingItems from "@/components/Pending/PendingItems"

const API_BASE = `${import.meta.env.VITE_API_URL}/api/v1`

function getToken() {
  return localStorage.getItem("access_token")
}

async function fetchEligible(params: {
  date_from: string
  date_to: string
}): Promise<any> {
  const res = await fetch(
    `${API_BASE}/worklogs/eligible?date_from=${encodeURIComponent(params.date_from)}&date_to=${encodeURIComponent(params.date_to)}`,
    { headers: { Authorization: `Bearer ${getToken()}` } }
  )
  if (!res.ok) throw new Error("Failed to load eligible worklogs")
  return res.json()
}

async function createBatch(payload: {
  date_from: string
  date_to: string
  worklog_ids: string[]
}): Promise<any> {
  const res = await fetch(`${API_BASE}/worklogs/payment-batches`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.detail || "Failed to create batch")
  }
  return res.json()
}

async function confirmBatch(batchId: string): Promise<any> {
  const res = await fetch(
    `${API_BASE}/worklogs/payment-batches/${batchId}/confirm`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${getToken()}` },
    }
  )
  if (!res.ok) throw new Error("Failed to confirm payment")
  return res.json()
}

export const Route = createFileRoute("/_layout/worklogs/payment")({
  component: PaymentPage,
  head: () => ({
    meta: [{ title: "Process payment - Worklogs" }],
  }),
})

type Step = "select" | "exclude" | "review" | "done"

function PaymentPage() {
  const queryClient = useQueryClient()
  const [step, setStep] = useState<Step>("select")
  const [dateFrom, setDateFrom] = useState("")
  const [dateTo, setDateTo] = useState("")
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set())
  const [batchId, setBatchId] = useState<string | null>(null)

  const canFetchEligible = step === "select" && !!dateFrom && !!dateTo
  const { data: eligibleData, isLoading: loadingEligible } = useQuery({
    queryKey: ["eligible", dateFrom, dateTo],
    queryFn: () =>
      fetchEligible({
        date_from: new Date(dateFrom).toISOString(),
        date_to: new Date(dateTo).toISOString(),
      }),
    enabled: canFetchEligible,
  })

  const eligibleList = (eligibleData as { data?: unknown[] } | undefined)?.data ?? []
  const selectedIds = eligibleList
    .filter((w: any) => !excludedIds.has(w.id))
    .map((w: any) => w.id)

  const createBatchMutation = useMutation({
    mutationFn: () =>
      createBatch({
        date_from: new Date(dateFrom).toISOString(),
        date_to: new Date(dateTo).toISOString(),
        worklog_ids: selectedIds,
      }),
    onSuccess: (res: any) => {
      setBatchId(res.id)
      setStep("review")
    },
  })

  const confirmMutation = useMutation({
    mutationFn: () => confirmBatch(batchId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["worklogs"] })
      setStep("done")
    },
  })

  const onExcludeToggle = (id: string, checked: boolean) => {
    setExcludedIds((prev) => {
      const next = new Set(prev)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const onExcludeFreelancer = (email: string) => {
    const idsToExclude = eligibleList
      .filter((w: any) => w.freelancer_email === email)
      .map((w: any) => w.id)
    setExcludedIds((prev) => {
      const next = new Set(prev)
      idsToExclude.forEach((id: string) => next.add(id))
      return next
    })
  }

  if (step === "done") {
    return (
      <div className="flex flex-col gap-6">
        <div className="rounded-lg border bg-card p-6">
          <h2 className="text-xl font-semibold">Payment confirmed</h2>
          <p className="text-muted-foreground mt-2">
            The payment batch has been processed. Worklogs are marked as paid.
          </p>
          <Button asChild className="mt-4">
            <Link to="/worklogs">Back to worklogs</Link>
          </Button>
        </div>
      </div>
    )
  }

  if (step === "review" && batchId) {
    const batch = createBatchMutation.data
    return (
      <div className="flex flex-col gap-6">
        <Button variant="ghost" size="sm" asChild>
          <Link to="/worklogs">← Back to worklogs</Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Review payment batch</h1>
          <p className="text-muted-foreground">
            Total: ${batch?.total_amount?.toFixed(2)} ·{" "}
            {batch?.worklogs?.length ?? 0} worklogs
          </p>
        </div>
        <div className="border rounded-md">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Task</TableHead>
                <TableHead>Freelancer</TableHead>
                <TableHead>Earned</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(batch?.worklogs ?? []).map((w: any) => (
                <TableRow key={w.worklog_id}>
                  <TableCell>{w.task_name}</TableCell>
                  <TableCell>{w.freelancer_email}</TableCell>
                  <TableCell>${w.earned.toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setStep("exclude")
              setBatchId(null)
            }}
          >
            Back
          </Button>
          <Button
            onClick={() => confirmMutation.mutate()}
            disabled={confirmMutation.isPending}
          >
            {confirmMutation.isPending ? "Confirming…" : "Confirm payment"}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/worklogs">← Back to worklogs</Link>
      </Button>
      <div>
        <h1 className="text-2xl font-bold">Process payment</h1>
        <p className="text-muted-foreground">
          Select date range, then choose worklogs to include in the batch.
        </p>
      </div>

      <Tabs
        value={step === "exclude" ? "exclude" : "select"}
        onValueChange={(v) => setStep(v as Step)}
      >
        <TabsList>
          <TabsTrigger value="select">Date range</TabsTrigger>
          <TabsTrigger value="exclude" disabled={eligibleList.length === 0}>
            Exclude worklogs
          </TabsTrigger>
        </TabsList>

        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-end gap-4 p-4 border rounded-md bg-muted/20">
            <div className="flex flex-col gap-2">
              <Label htmlFor="pay_date_from">From</Label>
              <Input
                id="pay_date_from"
                type="datetime-local"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="pay_date_to">To</Label>
              <Input
                id="pay_date_to"
                type="datetime-local"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          </div>

          {canFetchEligible && loadingEligible && <PendingItems />}
          {canFetchEligible && !loadingEligible && eligibleList.length > 0 && (
            <>
              <p className="text-sm text-muted-foreground">
                {eligibleList.length} worklog(s) eligible. Uncheck to exclude
                from payment batch.
              </p>
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="w-[50px]">Include</TableHead>
                      <TableHead>Task</TableHead>
                      <TableHead>Freelancer</TableHead>
                      <TableHead>Earned</TableHead>
                      <TableHead>Exclude freelancer</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {eligibleList.map((row: any) => (
                      <TableRow key={row.id}>
                        <TableCell>
                          <Checkbox
                            checked={!excludedIds.has(row.id)}
                            onCheckedChange={(checked) =>
                              onExcludeToggle(row.id, !checked)
                            }
                            aria-label="Include worklog in payment"
                          />
                        </TableCell>
                        <TableCell>{row.task_name}</TableCell>
                        <TableCell>{row.freelancer_email}</TableCell>
                        <TableCell>${row.earned.toFixed(2)}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              onExcludeFreelancer(row.freelancer_email)
                            }
                            aria-label="Exclude all worklogs from this freelancer"
                          >
                            Exclude freelancer
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <Button
                onClick={() => createBatchMutation.mutate()}
                disabled={
                  selectedIds.length === 0 || createBatchMutation.isPending
                }
              >
                {createBatchMutation.isPending
                  ? "Creating…"
                  : `Create batch (${selectedIds.length} worklogs)`}
              </Button>
            </>
          )}
          {canFetchEligible &&
            !loadingEligible &&
            eligibleList.length === 0 &&
            dateFrom &&
            dateTo && (
              <p className="text-muted-foreground">
                No pending worklogs in this date range.
              </p>
            )}
        </div>
      </Tabs>
    </div>
  )
}
