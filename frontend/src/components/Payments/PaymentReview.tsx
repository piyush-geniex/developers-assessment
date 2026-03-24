import { useState, useMemo } from "react"
import { useNavigate } from "@tanstack/react-router"
import { ArrowLeft, CheckCircle, UserX, DollarSign, ChevronDown, ChevronRight } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { usePayment } from "@/context/PaymentContext"
import type { WorklogWithDetails } from "@/types/worklog"

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function PaymentReview() {
  const navigate = useNavigate()
  const {
    selectedWorklogs,
    excludedWorklogIds,
    excludedFreelancerIds,
    toggleWorklogExclusion,
    toggleFreelancerExclusion,
    getPayableWorklogs,
    getTotalPayableAmount,
    clearSelection,
  } = usePayment()

  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [confirmed, setConfirmed] = useState(false)

  const payableWorklogs = getPayableWorklogs()
  const totalAmount = getTotalPayableAmount()

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const expandAll = () => {
    if (expandedIds.size === selectedWorklogs.length) {
      setExpandedIds(new Set())
    } else {
      setExpandedIds(new Set(selectedWorklogs.map((w) => w.id)))
    }
  }

  const freelancerGroups = useMemo(() => {
    const groups = new Map<string, { name: string; id: string; worklogs: WorklogWithDetails[]; total: number }>()
    for (const w of selectedWorklogs) {
      const fId = w.freelancerId
      const existing = groups.get(fId)
      if (existing) {
        existing.worklogs.push(w)
        existing.total += w.totalEarnings
      } else {
        groups.set(fId, {
          name: w.freelancer.name,
          id: fId,
          worklogs: [w],
          total: w.totalEarnings,
        })
      }
    }
    return Array.from(groups.values())
  }, [selectedWorklogs])

  if (confirmed) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <CheckCircle className="h-16 w-16 text-green-500" />
        <h2 className="text-2xl font-bold">Payment Confirmed!</h2>
        <p className="text-muted-foreground">
          {payableWorklogs.length} worklogs totaling {formatCurrency(totalAmount)} have been
          submitted for payment.
        </p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => {
            clearSelection()
            setConfirmed(false)
            navigate({ to: "/worklogs" })
          }}
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Worklogs
        </Button>
      </div>
    )
  }

  if (selectedWorklogs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <DollarSign className="h-16 w-16 text-muted-foreground" />
        <h2 className="text-xl font-semibold">No worklogs selected</h2>
        <p className="text-muted-foreground">
          Go to the Worklogs page, select worklogs, and click "Review Payment".
        </p>
        <Button variant="outline" onClick={() => navigate({ to: "/worklogs" })}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Go to Worklogs
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Selected Worklogs</p>
          <p className="text-2xl font-bold">{selectedWorklogs.length}</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Payable Worklogs</p>
          <p className="text-2xl font-bold">{payableWorklogs.length}</p>
          {selectedWorklogs.length !== payableWorklogs.length && (
            <p className="text-xs text-muted-foreground mt-1">
              {selectedWorklogs.length - payableWorklogs.length} excluded
            </p>
          )}
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Total Payable</p>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalAmount)}</p>
        </div>
      </div>

      {/* Freelancer Exclusion */}
      <div>
        <h3 className="font-semibold mb-3">Freelancers in this batch</h3>
        <div className="flex flex-wrap gap-3">
          {freelancerGroups.map((group) => {
            const isExcluded = excludedFreelancerIds.has(group.id)
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => toggleFreelancerExclusion(group.id)}
                className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-colors ${
                  isExcluded
                    ? "border-destructive/50 bg-destructive/10 text-destructive line-through"
                    : "hover:bg-muted"
                }`}
                aria-label={
                  isExcluded
                    ? `Include ${group.name} in payment`
                    : `Exclude ${group.name} from payment`
                }
              >
                {isExcluded ? (
                  <UserX className="h-4 w-4" />
                ) : (
                  <Checkbox checked={true} className="pointer-events-none" />
                )}
                <span>{group.name}</span>
                <Badge variant="secondary">{formatCurrency(group.total)}</Badge>
              </button>
            )
          })}
        </div>
      </div>

      <Separator />

      {/* Worklog Table with inline time entries */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold">Worklogs & Time Entries</h3>
          <Button variant="ghost" size="sm" onClick={expandAll}>
            {expandedIds.size === selectedWorklogs.length ? "Collapse All" : "Expand All"}
          </Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-10" />
              <TableHead className="w-10">Include</TableHead>
              <TableHead>Task</TableHead>
              <TableHead>Freelancer</TableHead>
              <TableHead className="text-right">Hours</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {selectedWorklogs.map((w) => {
              const isWorklogExcluded = excludedWorklogIds.has(w.id)
              const isFreelancerExcluded = excludedFreelancerIds.has(w.freelancerId)
              const isExcluded = isWorklogExcluded || isFreelancerExcluded
              const isExpanded = expandedIds.has(w.id)

              return (
                <>
                  <TableRow
                    key={w.id}
                    className={`${isExcluded ? "opacity-50" : ""} cursor-pointer`}
                    onClick={() => toggleExpand(w.id)}
                  >
                    <TableCell>
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      )}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={!isWorklogExcluded}
                        onCheckedChange={() => toggleWorklogExclusion(w.id)}
                        disabled={isFreelancerExcluded}
                        aria-label={`Toggle inclusion of ${w.task.title}`}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{w.task.title}</div>
                      <div className="text-sm text-muted-foreground">{w.task.projectName}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{w.freelancer.name}</div>
                      {isFreelancerExcluded && (
                        <Badge variant="destructive" className="text-xs mt-1">
                          Freelancer excluded
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">{w.totalHours}h</TableCell>
                    <TableCell className="text-right font-semibold">
                      {isExcluded ? (
                        <span className="line-through text-muted-foreground">
                          {formatCurrency(w.totalEarnings)}
                        </span>
                      ) : (
                        formatCurrency(w.totalEarnings)
                      )}
                    </TableCell>
                    <TableCell>{formatDate(w.createdAt)}</TableCell>
                  </TableRow>

                  {/* Inline time entries (expanded) */}
                  {isExpanded &&
                    w.timeEntries.map((entry) => (
                      <TableRow
                        key={entry.id}
                        className={`bg-muted/30 ${isExcluded ? "opacity-50" : ""}`}
                      >
                        <TableCell />
                        <TableCell />
                        <TableCell colSpan={2} className="text-sm text-muted-foreground pl-8">
                          {entry.description}
                        </TableCell>
                        <TableCell className="text-right text-sm">{entry.hours}h</TableCell>
                        <TableCell className="text-right text-sm">
                          {formatCurrency(entry.hours * w.freelancer.hourlyRate)}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(entry.date)}
                        </TableCell>
                      </TableRow>
                    ))}
                </>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <Separator />

      {/* Actions */}
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={() => navigate({ to: "/worklogs" })}>
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back
        </Button>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium">
            Paying {formatCurrency(totalAmount)} for {payableWorklogs.length} worklogs
          </span>
          <Button
            onClick={() => setConfirmOpen(true)}
            disabled={payableWorklogs.length === 0}
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            Confirm Payment
          </Button>
        </div>
      </div>

      {/* Confirm Dialog */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Payment</DialogTitle>
            <DialogDescription>
              You are about to process payment for {payableWorklogs.length} worklogs totaling{" "}
              <span className="font-semibold text-foreground">{formatCurrency(totalAmount)}</span>.
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setConfirmOpen(false)
                setConfirmed(true)
              }}
            >
              Confirm & Pay
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
