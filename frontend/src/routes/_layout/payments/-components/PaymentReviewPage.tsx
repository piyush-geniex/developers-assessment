import { useEffect, useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import { mockApi, mockWorklogs } from "@/data/mockPaymentData"
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Trash2,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export default function PaymentReviewPage() {
  const navigate = useNavigate()
  const [selectedWorklogs, setSelectedWorklogs] = useState<string[]>([])
  const [excludedIds, setExcludedIds] = useState<Set<string>>(new Set())
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successDialog, setSuccessDialog] = useState(false)
  const [paymentResult, setPaymentResult] = useState<any>(null)

  useEffect(() => {
    // Get selected worklogs from sessionStorage
    const stored = sessionStorage.getItem("selectedWorklogs")
    if (stored) {
      setSelectedWorklogs(JSON.parse(stored))
    } else {
      // No selection, redirect back
      navigate({ to: "/payments" })
    }
  }, [navigate])

  const reviewWorklogs = mockWorklogs.filter((w) => selectedWorklogs.includes(w.id))
  const includedWorklogs = reviewWorklogs.filter((w) => !excludedIds.has(w.id))

  const totalEarnings = includedWorklogs.reduce((sum, w) => sum + w.totalEarnings, 0)
  const totalHours = includedWorklogs.reduce((sum, w) => sum + w.totalHours, 0)
  const freelancerCount = new Set(includedWorklogs.map((w) => w.freelancerId)).size

  const handleExclude = (worklogId: string) => {
    const newExcluded = new Set(excludedIds)
    newExcluded.add(worklogId)
    setExcludedIds(newExcluded)
  }

  const handleUnexclude = (worklogId: string) => {
    const newExcluded = new Set(excludedIds)
    newExcluded.delete(worklogId)
    setExcludedIds(newExcluded)
  }

  const handleExcludeFreelancer = (freelancerId: string) => {
    const worklogsToExclude = reviewWorklogs
      .filter((w) => w.freelancerId === freelancerId)
      .map((w) => w.id)

    const newExcluded = new Set(excludedIds)
    worklogsToExclude.forEach((id) => newExcluded.add(id))
    setExcludedIds(newExcluded)
  }

  const handleProcessPayment = async () => {
    try {
      setIsProcessing(true)
      setError(null)

      const result = await mockApi.processPayment(selectedWorklogs, Array.from(excludedIds))

      setPaymentResult(result.data)
      setSuccessDialog(true)

      // Clear sessionStorage
      sessionStorage.removeItem("selectedWorklogs")
    } catch (err) {
      setError("Failed to process payment. Please try again.")
      console.error(err)
    } finally {
      setIsProcessing(false)
    }
  }

  const handleBackToSelection = () => {
    navigate({ to: "/payments" })
  }

  if (selectedWorklogs.length === 0) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={handleBackToSelection}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Worklogs
        </Button>
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>No worklogs selected. Please select worklogs to review.</AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Payment Review</h1>
          <p className="text-muted-foreground mt-1">
            Review and confirm payment for selected worklogs
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleBackToSelection}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Modify Selection
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Worklogs</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{includedWorklogs.length}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {excludedIds.size > 0 && `${excludedIds.size} excluded`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Total Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalHours}h</p>
            <p className="text-xs text-muted-foreground mt-1">
              across {freelancerCount} freelancer{freelancerCount !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Total Payment</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">${totalEarnings.toFixed(2)}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Worklogs to be Paid</CardTitle>
          <CardDescription>
            {includedWorklogs.length} of {reviewWorklogs.length} selected worklogs
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {includedWorklogs.map((worklog) => (
            <div
              key={worklog.id}
              className="flex items-start justify-between p-3 border rounded-lg hover:bg-muted/50"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <p className="font-medium">{worklog.freelancerName}</p>
                </div>
                <p className="text-sm text-muted-foreground mt-1">{worklog.taskName}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {worklog.totalHours}h @ ${worklog.hourlyRate}/h
                </p>
              </div>
              <div className="flex items-center gap-3 ml-4">
                <div className="text-right">
                  <p className="font-semibold">${worklog.totalEarnings.toFixed(2)}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleExclude(worklog.id)}
                  aria-label={`Exclude worklog for ${worklog.freelancerName}`}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {excludedIds.size > 0 && (
        <Card className="border-destructive/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <XCircle className="h-5 w-5 text-destructive" />
              Excluded Worklogs ({excludedIds.size})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {reviewWorklogs
              .filter((w) => excludedIds.has(w.id))
              .map((worklog) => (
                <div
                  key={worklog.id}
                  className="flex items-start justify-between p-3 border border-destructive/20 rounded-lg bg-destructive/5"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <XCircle className="h-4 w-4 text-destructive" />
                      <p className="font-medium text-destructive">{worklog.freelancerName}</p>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{worklog.taskName}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {worklog.totalHours}h @ ${worklog.hourlyRate}/h
                    </p>
                  </div>
                  <div className="flex items-center gap-3 ml-4">
                    <div className="text-right">
                      <p className="font-semibold line-through">
                        ${worklog.totalEarnings.toFixed(2)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleUnexclude(worklog.id)}
                      aria-label={`Include worklog for ${worklog.freelancerName}`}
                    >
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    </Button>
                  </div>
                </div>
              ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Exclude by Freelancer</CardTitle>
          <CardDescription>Quickly exclude all worklogs from a freelancer</CardDescription>
        </CardHeader>
        <CardContent >
          <div className="space-y-2">
            {Array.from(new Set(reviewWorklogs.map((w) => w.freelancerId))).map(
              (freelancerId) => {
                const freelancer = reviewWorklogs.find((w) => w.freelancerId === freelancerId)
                const allExcluded = reviewWorklogs
                  .filter((w) => w.freelancerId === freelancerId)
                  .every((w) => excludedIds.has(w.id))

                return (
                  <div key={freelancerId} className="flex items-center justify-between">
                    <p className="font-medium">{freelancer?.freelancerName}</p>
                    {!allExcluded ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleExcludeFreelancer(freelancerId)}
                      >
                        Exclude All
                      </Button>
                    ) : (
                      <Badge variant="secondary">Excluded</Badge>
                    )}
                  </div>
                )
              }
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button variant="outline" onClick={handleBackToSelection}>
          Back
        </Button>
        <Button
          onClick={handleProcessPayment}
          disabled={isProcessing || includedWorklogs.length === 0}
          className="gap-2"
        >
          {isProcessing && <Loader2 className="h-4 w-4 animate-spin" />}
          {isProcessing ? "Processing..." : "Process Payment"}
        </Button>
      </div>

      <Dialog open={successDialog} onOpenChange={setSuccessDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-6 w-6 text-green-600" />
              Payment Processed Successfully
            </DialogTitle>
          </DialogHeader>
          <DialogDescription className="space-y-4 py-4">
            <div>
              <p className="text-sm text-muted-foreground">Total Amount Processed</p>
              <p className="text-3xl font-bold text-green-600">
                ${paymentResult?.totalAmount?.toFixed(2)}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Processed Date</p>
              <p className="font-medium">
                {paymentResult?.paymentDate &&
                  new Date(paymentResult.paymentDate).toLocaleString()}
              </p>
            </div>
            <div className="p-3 bg-muted rounded">
              <p className="text-sm font-medium">{paymentResult?.message}</p>
            </div>
          </DialogDescription>
          <DialogFooter>
            <Button
              onClick={() => {
                setSuccessDialog(false)
                navigate({ to: "/payments" })
              }}
            >
              Return to Worklogs
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
