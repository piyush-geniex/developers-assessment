import { ChevronDown, ChevronRight, UserX, X } from "lucide-react"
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
  const [excludedWorklogs, setExcludedWorklogs] = useState<Set<string>>(
    new Set(),
  )
  const [excludedFreelancers, setExcludedFreelancers] = useState<Set<string>>(
    new Set(),
  )
  // tracks which worklog rows are expanded to show time entries
  const [expandedWorklogs, setExpandedWorklogs] = useState<Set<string>>(
    new Set(),
  )
  // tracks which freelancer sections are expanded
  const [expandedFreelancers, setExpandedFreelancers] = useState<Set<string>>(
    new Set(),
  )

  const activeIds = selectedIds.filter(
    (id) =>
      !excludedWorklogs.has(id) &&
      !excludedFreelancers.has(
        worklogs.find((w) => w.id === id)?.freelancerId ?? "",
      ),
  )
  const summaries = paymentSummaries(activeIds)
  const grandTotal = summaries.reduce((s, x) => s + x.totalAmount, 0)

  function toggleExcludeWorklog(id: string) {
    setExcludedWorklogs((prev) => {
      const n = new Set(prev)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }

  function toggleExcludeFreelancer(fid: string) {
    setExcludedFreelancers((prev) => {
      const n = new Set(prev)
      n.has(fid) ? n.delete(fid) : n.add(fid)
      return n
    })
  }

  function toggleExpandFreelancer(fid: string) {
    setExpandedFreelancers((prev) => {
      const n = new Set(prev)
      n.has(fid) ? n.delete(fid) : n.add(fid)
      return n
    })
  }

  function toggleExpandWorklog(id: string) {
    setExpandedWorklogs((prev) => {
      const n = new Set(prev)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }

  function handleClose() {
    setExcludedWorklogs(new Set())
    setExcludedFreelancers(new Set())
    setExpandedWorklogs(new Set())
    setExpandedFreelancers(new Set())
    onClose()
  }

  function handleConfirm() {
    setExcludedWorklogs(new Set())
    setExcludedFreelancers(new Set())
    setExpandedWorklogs(new Set())
    setExpandedFreelancers(new Set())
    onConfirm()
  }

  // all freelancer sections — including excluded ones — so admin can undo
  const allSummaries = paymentSummaries(selectedIds)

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
              Exclude worklogs or entire freelancers before confirming.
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
          {allSummaries.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No worklogs selected.
            </p>
          ) : (
            allSummaries.map((s) => {
              const isFreelancerExcluded = excludedFreelancers.has(
                s.freelancerId,
              )
              const isFreelancerExpanded = expandedFreelancers.has(
                s.freelancerId,
              )
              const freelancer = getFreelancer(s.freelancerId)

              // worklogs for this freelancer, respecting per-worklog exclusions
              const freelancerWorklogs = worklogs.filter((w) =>
                s.worklogIds.includes(w.id),
              )
              const includedRows = freelancerWorklogs.filter(
                (w) => !excludedWorklogs.has(w.id),
              )
              const freelancerTotal = includedRows.reduce(
                (sum, w) => sum + w.totalEarnings,
                0,
              )
              const freelancerHours = includedRows.reduce(
                (sum, w) => sum + w.totalHours,
                0,
              )

              return (
                <div
                  key={s.freelancerId}
                  className={`border rounded-lg overflow-hidden transition-opacity ${
                    isFreelancerExcluded ? "opacity-50" : ""
                  }`}
                >
                  {/* Freelancer header row */}
                  <div className="flex items-center bg-muted/30">
                    <button
                      type="button"
                      className="flex-1 flex items-center justify-between p-4 hover:bg-muted/50 transition-colors text-left"
                      onClick={() => toggleExpandFreelancer(s.freelancerId)}
                      aria-expanded={isFreelancerExpanded}
                    >
                      <div className="flex items-center gap-3">
                        {isFreelancerExpanded ? (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        )}
                        <div>
                          <div className="font-medium flex items-center gap-2">
                            {s.freelancerName}
                            {isFreelancerExcluded && (
                              <span className="text-xs text-destructive font-normal">
                                excluded
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {freelancer?.email} · ${freelancer?.hourlyRate}/hr
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div
                          className={`font-semibold ${isFreelancerExcluded ? "line-through text-muted-foreground" : ""}`}
                        >
                          ${freelancerTotal.toFixed(2)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {freelancerHours}h · {includedRows.length} worklog
                          {includedRows.length !== 1 ? "s" : ""}
                        </div>
                      </div>
                    </button>

                    {/* Freelancer-level exclude toggle */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`h-8 w-8 p-0 mr-3 shrink-0 ${
                        isFreelancerExcluded
                          ? "text-destructive hover:text-foreground"
                          : "text-muted-foreground hover:text-destructive"
                      }`}
                      onClick={() => toggleExcludeFreelancer(s.freelancerId)}
                      aria-label={
                        isFreelancerExcluded
                          ? `Re-include ${s.freelancerName}`
                          : `Exclude all worklogs for ${s.freelancerName}`
                      }
                    >
                      <UserX className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  {/* Worklog rows */}
                  {isFreelancerExpanded && (
                    <div className="border-t divide-y">
                      {freelancerWorklogs.map((w) => {
                        const isWorklogExcluded =
                          excludedWorklogs.has(w.id) || isFreelancerExcluded
                        const isWorklogExpanded = expandedWorklogs.has(w.id)

                        return (
                          <div key={w.id}>
                            {/* Worklog row */}
                            <div
                              className={`flex items-center transition-opacity ${
                                isWorklogExcluded ? "opacity-40" : ""
                              }`}
                            >
                              <button
                                type="button"
                                className="flex-1 flex items-center justify-between px-4 py-2.5 hover:bg-muted/30 transition-colors text-left text-sm"
                                onClick={() => toggleExpandWorklog(w.id)}
                                aria-expanded={isWorklogExpanded}
                                disabled={isWorklogExcluded}
                              >
                                <div className="flex items-center gap-2">
                                  {isWorklogExpanded ? (
                                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                                  ) : (
                                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                                  )}
                                  <span className="font-medium">
                                    {w.taskName}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    {w.entries.length} entries
                                  </span>
                                </div>
                                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                  <span>{w.totalHours}h</span>
                                  <span className="font-medium text-foreground">
                                    ${w.totalEarnings.toFixed(2)}
                                  </span>
                                </div>
                              </button>

                              {/* Per-worklog exclude — only when freelancer is not excluded */}
                              {!isFreelancerExcluded && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className={`h-7 w-7 p-0 mr-3 shrink-0 ${
                                    excludedWorklogs.has(w.id)
                                      ? "text-destructive hover:text-foreground"
                                      : "text-muted-foreground hover:text-destructive"
                                  }`}
                                  onClick={() => toggleExcludeWorklog(w.id)}
                                  aria-label={
                                    excludedWorklogs.has(w.id)
                                      ? `Re-include ${w.taskName}`
                                      : `Exclude ${w.taskName}`
                                  }
                                >
                                  <X className="h-3.5 w-3.5" />
                                </Button>
                              )}
                            </div>

                            {/* Time entries — shown when worklog is expanded and not excluded */}
                            {isWorklogExpanded && !isWorklogExcluded && (
                              <div className="bg-muted/20 border-t">
                                <Table>
                                  <TableHeader>
                                    <TableRow className="hover:bg-transparent">
                                      <TableHead className="text-xs pl-10">
                                        Date
                                      </TableHead>
                                      <TableHead className="text-xs">
                                        Description
                                      </TableHead>
                                      <TableHead className="text-xs text-right">
                                        Hours
                                      </TableHead>
                                      <TableHead className="text-xs text-right pr-4">
                                        Amount
                                      </TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {w.entries.map((e) => (
                                      <TableRow
                                        key={e.id}
                                        className="hover:bg-muted/30"
                                      >
                                        <TableCell className="text-xs text-muted-foreground pl-10 py-2 whitespace-nowrap">
                                          {e.date}
                                        </TableCell>
                                        <TableCell className="text-xs py-2">
                                          {e.description}
                                        </TableCell>
                                        <TableCell className="text-xs text-right py-2 tabular-nums">
                                          {e.hours}h
                                        </TableCell>
                                        <TableCell className="text-xs text-right py-2 tabular-nums font-medium pr-4">
                                          $
                                          {(
                                            (freelancer?.hourlyRate ?? 0) *
                                            e.hours
                                          ).toFixed(2)}
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              </div>
                            )}
                          </div>
                        )
                      })}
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
