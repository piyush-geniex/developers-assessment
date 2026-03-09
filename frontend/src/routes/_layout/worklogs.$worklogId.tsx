import { useQuery } from "@tanstack/react-query"
import { Link, createFileRoute } from "@tanstack/react-router"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatUSD, worklogsApi } from "@/lib/worklogs-api"

export const Route = createFileRoute("/_layout/worklogs/$worklogId")({
  component: WorklogDetailPage,
  head: () => ({
    meta: [
      {
        title: "Worklog Detail - FastAPI Cloud",
      },
    ],
  }),
})

const toShortDate = (iso: string) => iso.slice(0, 10)
const toDateTimeLabel = (iso: string) => iso.replace("T", " ").replace("Z", "")

function WorklogDetailPage() {
  const { worklogId } = Route.useParams()
  const { data, isLoading, error } = useQuery({
    queryKey: ["worklog-detail", worklogId],
    queryFn: () => worklogsApi.detail(worklogId),
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Worklog Detail</h1>
          <p className="text-sm text-muted-foreground">
            Inspect all time entries before payment approval.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link to="/worklogs">
            <ArrowLeft className="size-4" />
            Back
          </Link>
        </Button>
      </div>

      {isLoading ? (
        <div className="text-sm text-muted-foreground">Loading worklog...</div>
      ) : error ? (
        <div className="text-sm text-destructive">
          Failed to load worklog details. Please try again.
        </div>
      ) : !data ? null : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>{data.data.task_name}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 text-sm md:grid-cols-2">
              <p>
                Freelancer: <span className="font-medium">{data.data.freelancer_name}</span>
              </p>
              <p>
                Period Start (UTC):{" "}
                <span className="font-medium">{toShortDate(data.data.period_start)}</span>
              </p>
              <p>
                Period End (UTC):{" "}
                <span className="font-medium">{toShortDate(data.data.period_end)}</span>
              </p>
              <p>
                Total Hours: <span className="font-medium">{data.data.total_hours}</span>
              </p>
              <p>
                Total Amount:{" "}
                <span className="font-medium">{formatUSD(data.data.total_amount)}</span>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Time Entries</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 md:hidden">
                {data.data.entries.map((entry) => (
                  <div key={entry.id} className="rounded-lg border p-3 space-y-1">
                    <p className="text-sm">Start: {toDateTimeLabel(entry.started_at)}</p>
                    <p className="text-sm">End: {toDateTimeLabel(entry.ended_at)}</p>
                    <div className="flex items-center justify-between text-sm">
                      <span>Hours: {entry.hours}</span>
                      <span>{formatUSD(entry.amount)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{entry.note}</p>
                  </div>
                ))}
              </div>
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Started At (UTC)</TableHead>
                      <TableHead>Ended At (UTC)</TableHead>
                      <TableHead>Hours</TableHead>
                      <TableHead>Rate</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Note</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.data.entries.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell>{toDateTimeLabel(entry.started_at)}</TableCell>
                        <TableCell>{toDateTimeLabel(entry.ended_at)}</TableCell>
                        <TableCell>{entry.hours}</TableCell>
                        <TableCell>{formatUSD(entry.rate_per_hour)}</TableCell>
                        <TableCell>{formatUSD(entry.amount)}</TableCell>
                        <TableCell>{entry.note}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
