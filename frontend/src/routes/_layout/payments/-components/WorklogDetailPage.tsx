import { useEffect, useState } from "react"
import { useParams, useNavigate } from "@tanstack/react-router"
import { mockApi } from "@/data/mockPaymentData"
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"

export default function WorklogDetailPage() {
  const params = useParams({ from: "/_layout/payments/$worklogId" })
  const worklogId = params.worklogId
  const navigate = useNavigate()
  
  console.log("WorklogDetailPage mounted with params:", params, "worklogId:", worklogId)
  
  const [worklog, setWorklog] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [timeEntries, setTimeEntries] = useState<any[]>([])

  useEffect(() => {
    const fetchWorklog = async () => {
      try {
        console.log("Fetching worklog with ID:", worklogId)
        setIsLoading(true)
        setError(null)
        const response = await mockApi.getWorklogById(worklogId)
        console.log("Worklog response:", response)
        if (!response.data) {
          console.log("No worklog found for ID:", worklogId)
          setError("Worklog not found")
        } else {
          console.log("Worklog loaded successfully:", response.data)
          setWorklog(response.data)
          setTimeEntries(response.data.timeEntries || [])
        }
      } catch (err) {
        console.error("Error fetching worklog:", err)
        setError("Failed to load worklog details. Please try again.")
      } finally {
        setIsLoading(false)
      }
    }

    if (worklogId) {
      fetchWorklog()
    } else {
      console.log("No worklogId provided to component")
      setError("Invalid worklog ID")
      setIsLoading(false)
    }
  }, [worklogId])

  const handleApproveEntry = (entryId: string) => {
    setTimeEntries(timeEntries.map(entry =>
      entry.id === entryId ? { ...entry, status: "approved" } : entry
    ))
  }

  const handleRejectEntry = (entryId: string) => {
    setTimeEntries(timeEntries.map(entry =>
      entry.id === entryId ? { ...entry, status: "rejected" } : entry
    ))
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Loading worklog details...</p>
        </div>
      </div>
    )
  }

  if (error || !worklog) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={() => navigate({ to: "/payments" })}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Worklogs
        </Button>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error || "Worklog not found"}</AlertDescription>
        </Alert>
      </div>
    )
  }

  const approvedHours = timeEntries
    .filter((e: any) => e.status === "approved")
    .reduce((sum: number, e: any) => sum + e.hours, 0)

  const approvedEarnings = approvedHours * worklog.hourlyRate
  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate({ to: "/payments" })}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Worklogs
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Freelancer</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{worklog.freelancerName}</p>
            <p className="text-xs text-muted-foreground mt-1">{worklog.freelancerId}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Approved Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-1">
              <p className="text-2xl font-bold">{approvedHours}</p>
              <p className="text-xs text-muted-foreground">hours</p>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              of {worklog.totalHours} total hours
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Approved Earnings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">${approvedEarnings.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground mt-1">@ ${worklog.hourlyRate}/hour</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Task Details</CardTitle>
          <CardDescription>{worklog.taskName}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Task ID</p>
              <p className="font-medium">{worklog.taskId}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Status</p>
              <Badge className="mt-1">{worklog.status}</Badge>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Start Date</p>
              <p className="font-medium">
                {new Date(worklog.startDate).toLocaleDateString()}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">End Date</p>
              <p className="font-medium">
                {new Date(worklog.endDate).toLocaleDateString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Time Entries ({timeEntries.length})</CardTitle>
          <CardDescription>Individual time logs for this worklog - Click to approve, reject, or mark pending</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {timeEntries.map((entry: any) => (
              <div
                key={entry.id}
                className="flex items-start justify-between p-3 border rounded-lg hover:bg-muted/50"
              >
                <div className="flex-1">
                  <p className="font-medium">{entry.description}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {new Date(entry.date).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <div className="text-right">
                    <p className="font-semibold">{entry.hours}h</p>
                    <p className="text-sm text-muted-foreground">
                      ${(entry.hours * worklog.hourlyRate).toFixed(2)}
                    </p>
                  </div>
                  <Badge
                    className={`whitespace-nowrap cursor-default ${getStatusColor(entry.status)}`}
                    variant="secondary"
                  >
                    {entry.status}
                  </Badge>
                  <div className="flex gap-1">
                    <Button
                      variant={entry.status === "approved" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleApproveEntry(entry.id)}
                      className="text-xs"
                      title="Approve this entry for payment"
                    >
                      ✓
                    </Button>
                    <Button
                      variant={entry.status === "rejected" ? "destructive" : "outline"}
                      size="sm"
                      onClick={() => handleRejectEntry(entry.id)}
                      className="text-xs"
                      title="Reject this entry"
                    >
                      ✕
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
        <div>
          <p className="text-sm text-muted-foreground">Original Total</p>
          <p className="text-2xl font-bold">${worklog.totalEarnings.toFixed(2)}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted-foreground">Payable (approved only)</p>
          <p className="text-2xl font-bold text-green-600">${approvedEarnings.toFixed(2)}</p>
        </div>
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={() => navigate({ to: "/payments" })}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button onClick={() => navigate({ to: "/payments" })} className="gap-2">
          Done Reviewing
        </Button>
      </div>
    </div>
  )
}
