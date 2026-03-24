import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface DateRangeFilterProps {
  onDateRangeChange: (range: { startDate: string; endDate: string } | null) => void
}

export default function DateRangeFilter({ onDateRangeChange }: DateRangeFilterProps) {
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  useEffect(() => {
    if (startDate && endDate) {
      onDateRangeChange({ startDate, endDate })
    } else {
      onDateRangeChange(null)
    }
  }, [startDate, endDate, onDateRangeChange])

  const handleClear = () => {
    setStartDate("")
    setEndDate("")
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="start-date">Start Date</Label>
          <Input
            id="start-date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            aria-label="Filter start date"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="end-date">End Date</Label>
          <Input
            id="end-date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            aria-label="Filter end date"
          />
        </div>
      </div>

      {(startDate || endDate) && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {startDate && endDate
              ? `Showing worklogs from ${new Date(startDate).toLocaleDateString()} to ${new Date(endDate).toLocaleDateString()}`
              : "Please enter both start and end dates"}
          </p>
          <Button variant="outline" size="sm" onClick={handleClear}>
            Clear Filter
          </Button>
        </div>
      )}
    </div>
  )
}
