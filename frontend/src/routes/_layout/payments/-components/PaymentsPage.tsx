import { useEffect, useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import { mockApi } from "@/data/mockPaymentData"
import { AlertCircle, ChevronRight, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import DateRangeFilter from "./DateRangeFilter"
import WorklogTable from "./WorklogTable"

export default function PaymentsPage() {
  const navigate = useNavigate()
  const [worklogs, setWorklogs] = useState<any>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedWorklogs, setSelectedWorklogs] = useState<Set<string>>(new Set())
  const [dateRange, setDateRange] = useState<{ startDate: string; endDate: string } | null>(null)

  useEffect(() => {
    const fetchWorklogs = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const response = await mockApi.getWorklogs()
        setWorklogs(response.data)
      } catch (err) {
        setError("Failed to load worklogs. Please try again.")
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchWorklogs()
  }, [])

  const filteredWorklogs = worklogs.filter((worklog: any) => {
    if (!dateRange) return true

    const worklogStart = new Date(worklog.startDate)
    const worklogEnd = new Date(worklog.endDate)
    const filterStart = new Date(dateRange.startDate)
    const filterEnd = new Date(dateRange.endDate)

    return worklogEnd >= filterStart && worklogStart <= filterEnd
  })

  const selectedCount = selectedWorklogs.size
  const totalAllFiltered = filteredWorklogs.reduce((sum: number, w: any) => sum + w.totalEarnings, 0)
  const totalEarnings = filteredWorklogs
    .filter((w: any) => selectedWorklogs.has(w.id))
    .reduce((sum: number, w: any) => sum + w.totalEarnings, 0)

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedWorklogs(new Set(filteredWorklogs.map((w: any) => w.id)))
    } else {
      setSelectedWorklogs(new Set())
    }
  }

  const handleSelectWorklog = (worklogId: string, checked: boolean) => {
    const newSelected = new Set(selectedWorklogs)
    if (checked) {
      newSelected.add(worklogId)
    } else {
      newSelected.delete(worklogId)
    }
    setSelectedWorklogs(newSelected)
  }

  const handleProceedToReview = () => {
    if (selectedCount === 0) {
      setError("Please select at least one worklog to proceed")
      return
    }

    // Store selected worklogs in session/state for review page
    sessionStorage.setItem("selectedWorklogs", JSON.stringify(Array.from(selectedWorklogs)))
    navigate({ to: "/payments/review" })
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Loading worklogs...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Payment Management</h1>
        <p className="text-muted-foreground mt-1">Review and process payments for freelancer worklogs</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Filter by Date Range</CardTitle>
          <CardDescription>Select a date range to view eligible worklogs for payment</CardDescription>
        </CardHeader>
        <CardContent>
          <DateRangeFilter onDateRangeChange={setDateRange} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Worklogs</CardTitle>
            <CardDescription>
              {filteredWorklogs.length} worklog{filteredWorklogs.length !== 1 ? "s" : ""} found
            </CardDescription>
          </div>
          <div className="text-right flex gap-6">
                
        <div className="flex gap-3">
          <Button
            variant="outline"
            disabled={selectedCount === 0}
            onClick={() => setSelectedWorklogs(new Set())}
          >
            Clear Selection
          </Button>
          <Button
            onClick={handleProceedToReview}
            className="gap-2"
            disabled={selectedCount === 0}
          >
            Proceed to Review <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div>
            
        </div>
                    {selectedCount > 0 && (
              <div className="">
                <p className="text-sm text-muted-foreground">Selected</p>
                <p className="text-lg font-semibold text-blue-600">${totalEarnings.toFixed(2)}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-muted-foreground">Total Available</p>
              <p className="text-2xl font-bold text-green-600">${totalAllFiltered.toFixed(2)}</p>
            </div>

          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="select-all"
              checked={
                filteredWorklogs.length > 0 &&
                selectedCount === filteredWorklogs.length
              }
              onCheckedChange={handleSelectAll}
              aria-label="Select all worklogs"
            />
            <label htmlFor="select-all" className="text-sm font-medium cursor-pointer">
              {selectedCount > 0
                ? `Select all (${filteredWorklogs.length})`
                : "Select all worklogs"}
            </label>
          </div>

          <div className="border-t pt-4">
            <WorklogTable
              worklogs={filteredWorklogs}
              selectedWorklogs={selectedWorklogs}
              onSelectWorklog={handleSelectWorklog}
            />
          </div>
        </CardContent>
      </Card>

    </div>
  )
}
