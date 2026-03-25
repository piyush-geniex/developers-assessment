import { ChevronDown, ChevronRight, X } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { getFreelancer, paymentSummaries, worklogs } from "@/data/worklogs"

interface Props {
  open: boolean
  selectedIds: string[]
  onClose: () => void
  onConfirm: () => void
}

export function PaymentReview({
  open,
  selectedIds,
  onClose,
  onConfirm,
}: Props) {
  const [excluded, setExcluded] = useState<Set<string>>(new Set())
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const activeIds = selectedIds.filter((id) => !excluded.has(id))
  const summaries = paymentSummaries(activeIds)
  const grandTotal = summaries.reduce((s, x) => s + x.totalAmount, 0)

  function toggleExclude(id: string) {
    setExcluded((prev) => {
      const n = new Set(prev)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }

  function toggleExpand(id: string) {
    setExpanded((prev) => {
      const n = new Set(prev)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }

  function handleClose() {
    setExcluded(new Set())
    setExpanded(new Set())
    onClose()
  }

  function handleConfirm() {
    setExcluded(new Set())
    setExpanded(new Set())
    onConfirm()
  }

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity"
          onClick={handleClose}
          aria-hidden="true"
        />
      )}

      {/* Slide-in panel */}
      <div
        className={`fixed top-0 right-0 z-50 h-full w-[60%] bg-background border-l shadow-2xl flex flex-col transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Review Payment Batch"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b shrink-0">
          <div>
            <h2 className="text-lg font-semibold">Review Payment Batch</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Exclude individual worklogs before confirming.
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            onClick={handleClose}
            aria-label="Close payment review"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-3">
          {summaries.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              All worklogs excluded. Select at least one to proceed.
            </p>
          ) : (
            summaries.map((s) => {
              const isExpanded = expanded.has(s.freelancerId)
              const rows = worklogs.filter(
                (w) => s.worklogIds.includes(w.id) && !excluded.has(w.id),
              )
              const freelancer = getFreelancer(s.freelancerId)
              return (
                <div
                  key={s.freelancerId}
                  className="border rounded-lg overflow-hidden"
                >
                  <button
                    type="button"
                    className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors text-left"
                    onClick={() => toggleExpand(s.freelancerId)}
                    aria-expanded={isExpanded}
                  >
                    <div className="flex items-center gap-3">
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      )}
                      <div>
                        <div className="font-medium">{s.freelancerName}</div>
                        <div className="text-xs text-muted-foreground">
                          {freelancer?.email} · ${freelancer?.hourlyRate}/hr
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">
                        ${s.totalAmount.toFixed(2)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {s.totalHours}h · {rows.length} worklog
                        {rows.length !== 1 ? "s" : ""}
                      </div>
                    </div>
                  </button>
                  {isExpanded && (
                    <div className="border-t">
                      <Table>
                        <TableHeader>
                          <TableRow className="hover:bg-transparent">
                            <TableHead>Task</TableHead>
                            <TableHead>Period</TableHead>
                            <TableHead className="text-right">Hours</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                            <TableHead className="w-10" />
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {rows.map((w) => (
                            <TableRow key={w.id}>
                              <TableCell className="text-sm font-medium">
                                {w.taskName}
                              </TableCell>
                              <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                                {w.periodStart} → {w.periodEnd}
                              </TableCell>
                              <TableCell className="text-right text-sm">
                                {w.totalHours}h
                              </TableCell>
                              <TableCell className="text-right text-sm font-medium">
                                ${w.totalEarnings.toFixed(2)}
                              </TableCell>
                              <TableCell>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                                  onClick={() => toggleExclude(w.id)}
                                  aria-label={`Exclude ${w.taskName}`}
                                >
                                  <X className="h-3.5 w-3.5" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t px-6 py-5 flex flex-col gap-4">
          <Separator />
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              {activeIds.length} worklog{activeIds.length !== 1 ? "s" : ""} ·{" "}
              {summaries.length} freelancer{summaries.length !== 1 ? "s" : ""}
            </span>
            <div>
              <span className="text-muted-foreground mr-2">Total payout:</span>
              <span className="text-lg font-bold">
                ${grandTotal.toFixed(2)}
              </span>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={summaries.length === 0}>
              Confirm Payment · ${grandTotal.toFixed(2)}
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
