import { useQuery } from "@tanstack/react-query"
import PendingWorklogDetails from "@/components/Pending/PendingWorklogDetails"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  fetchWorklogDetails,
  type PaymentDashboardWorklogDetails,
} from "@/mock/paymentDashboardService"
import { formatCurrency } from "@/utils"

function formatUtcDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })
}

function formatUtcTime(value: string) {
  return new Date(value).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  })
}

function formatUtcDateTime(value: string) {
  return `${new Date(value).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  })} UTC`
}

function formatUtcRange(startedAt: string, endedAt: string) {
  return `${formatUtcTime(startedAt)}–${formatUtcTime(endedAt)} UTC`
}

export default function WorklogDetailsDialog({
  open,
  onOpenChange,
  worklogId,
  excludedWorklogIds,
  excludedFreelancerIds,
  toggleExcludeWorklog,
  toggleExcludeFreelancer,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  worklogId: string | null
  excludedWorklogIds: string[]
  excludedFreelancerIds: string[]
  toggleExcludeWorklog: (worklogId: string) => void
  toggleExcludeFreelancer: (freelancerId: string) => void
}) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["payment_dashboard_worklog_details_dialog", worklogId],
    queryFn: () =>
      worklogId
        ? fetchWorklogDetails(worklogId)
        : Promise.reject(new Error("Missing worklogId")),
    enabled: open && !!worklogId,
  })

  const details: PaymentDashboardWorklogDetails | undefined = data

  const totals = (() => {
    const timeEntries = details?.time_entries ?? []
    const totalHours = timeEntries.reduce((acc, entry) => acc + entry.hours, 0)
    const totalEarnings = timeEntries.reduce(
      (acc, entry) => acc + entry.earnings,
      0,
    )
    return { totalHours, totalEarnings }
  })()

  const isExcludedWorklog = worklogId
    ? excludedWorklogIds.includes(worklogId)
    : false

  const isExcludedFreelancer = details
    ? excludedFreelancerIds.includes(details.worklog.freelancer_id)
    : false

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] sm:max-w-6xl overflow-hidden p-0">
        <div className="flex h-full max-h-[90vh] flex-col">
          <DialogHeader className="shrink-0 border-b px-4 py-4 sm:px-6">
            <DialogTitle>Worklog details</DialogTitle>
            <DialogDescription>
              Review individual time entries and batch inclusion. All displayed
              times are in UTC.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
            {isLoading ? (
              <PendingWorklogDetails />
            ) : error || !details || !worklogId ? (
              <div className="flex flex-col gap-4">
                <p className="text-sm text-destructive">
                  {error instanceof Error
                    ? error.message
                    : "Failed to load worklog details."}
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                <div>
                  <div className="min-w-0 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="mt-1 break-all text-xl font-bold tracking-tight sm:text-2xl">
                        {details.worklog.id}
                      </div>
                      <div className="flex flex-col gap-2 lg:items-end">
                        {isExcludedFreelancer ? (
                          <Badge variant="destructive">
                            Freelancer excluded
                          </Badge>
                        ) : isExcludedWorklog ? (
                          <Badge variant="destructive">Worklog excluded</Badge>
                        ) : (
                          <Badge
                            variant="secondary"
                            className="text-foreground"
                          >
                            Included in batch
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-lg border bg-muted/20 p-3">
                        <div className="text-xs text-muted-foreground">
                          Task
                        </div>
                        <div className="mt-1 font-medium">
                          {details.worklog.task.title}
                        </div>
                      </div>

                      <div className="rounded-lg border bg-muted/20 p-3">
                        <div className="text-xs text-muted-foreground">
                          Freelancer
                        </div>
                        <div className="mt-1 font-medium">
                          {details.worklog.freelancer.full_name}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-lg border bg-muted/20 p-3">
                      <div className="text-xs text-muted-foreground">
                        Payment period
                      </div>
                      <div className="mt-1 text-sm leading-6">
                        {formatUtcDateTime(details.worklog.period_start_at)} →{" "}
                        {formatUtcDateTime(details.worklog.period_end_at)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-lg border bg-background p-3">
                    <Checkbox
                      checked={isExcludedWorklog}
                      disabled={isExcludedFreelancer}
                      aria-label="Exclude this worklog from payment"
                      onCheckedChange={() =>
                        toggleExcludeWorklog(details.worklog.id)
                      }
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium">Exclude worklog</div>
                      <div className="text-xs text-muted-foreground">
                        Remove only this worklog from the current batch.
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-lg border bg-background p-3">
                    <Checkbox
                      checked={isExcludedFreelancer}
                      aria-label="Exclude this freelancer from payment"
                      onCheckedChange={() =>
                        toggleExcludeFreelancer(details.worklog.freelancer_id)
                      }
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium">
                        Exclude freelancer
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Remove all worklogs for this freelancer from the current
                        batch.
                      </div>
                    </div>
                  </div>
                </div>

                <Tabs defaultValue="entries" className="w-full">
                  <TabsList>
                    <TabsTrigger value="entries">Time entries</TabsTrigger>
                  </TabsList>

                  <TabsContent value="entries" className="mt-2">
                    <div className="flex flex-col gap-4 rounded-lg border bg-card p-4">
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                          <h2 className="text-lg font-semibold">Logged time</h2>
                          <p className="text-sm text-muted-foreground">
                            {details.time_entries.length} entries ·{" "}
                            {totals.totalHours.toFixed(1)} hours · All times in
                            UTC
                          </p>
                        </div>
                      </div>

                      <div className="flex">
                        <div className="w-0 flex-1">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead className="min-w-[160px]">
                                  Entry
                                </TableHead>
                                <TableHead className="min-w-[140px]">
                                  Date
                                </TableHead>
                                <TableHead className="min-w-[180px]">
                                  Time
                                </TableHead>
                                <TableHead className="text-right">
                                  Hours
                                </TableHead>
                                <TableHead className="text-right">
                                  Earnings
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {details.time_entries.map((entry) => (
                                <TableRow key={entry.id}>
                                  <TableCell className="font-mono text-xs">
                                    {entry.id}
                                  </TableCell>
                                  <TableCell>
                                    {formatUtcDate(entry.started_at)}
                                  </TableCell>
                                  <TableCell className="whitespace-nowrap">
                                    {formatUtcRange(
                                      entry.started_at,
                                      entry.ended_at,
                                    )}
                                  </TableCell>
                                  <TableCell className="text-right">
                                    {entry.hours.toFixed(1)}
                                  </TableCell>
                                  <TableCell className="text-right font-medium">
                                    {formatCurrency(entry.earnings)}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </div>

                      <div className="rounded-lg bg-muted/20 p-4 flex justify-between">
                        <div className="space-y-3">
                          <div>
                            <div className="text-sm text-muted-foreground">
                              Worklog created at
                            </div>
                            <div className="mt-1 break-words text-sm font-medium sm:text-base">
                              {formatUtcDateTime(details.worklog.created_at)}
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-sm text-muted-foreground">
                            Total earnings
                          </div>
                          <div className="text-2xl font-bold tracking-tight">
                            {formatCurrency(totals.totalEarnings)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            )}
          </div>

          <DialogFooter className="shrink-0 border-t px-4 py-4 sm:px-6">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
              className="w-full sm:w-auto"
            >
              Close
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}
