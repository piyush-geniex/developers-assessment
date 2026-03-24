import { useState } from "react"
import { CalendarDays, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface DateRangeFilterProps {
  onFilter: (start: string, end: string) => void
  onClear: () => void
  isActive: boolean
}

export function DateRangeFilter({ onFilter, onClear, isActive }: DateRangeFilterProps) {
  const [start, setStart] = useState("")
  const [end, setEnd] = useState("")

  const handleApply = () => {
    if (start && end) {
      onFilter(start, end)
    }
  }

  const handleClear = () => {
    setStart("")
    setEnd("")
    onClear()
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <CalendarDays className="h-4 w-4 text-muted-foreground" />
      <input
        type="date"
        value={start}
        onChange={(e) => setStart(e.target.value)}
        className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
        aria-label="Start date"
      />
      <span className="text-sm text-muted-foreground">to</span>
      <input
        type="date"
        value={end}
        onChange={(e) => setEnd(e.target.value)}
        className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
        aria-label="End date"
      />
      <Button size="sm" onClick={handleApply} disabled={!start || !end}>
        Filter
      </Button>
      {isActive && (
        <Button size="sm" variant="ghost" onClick={handleClear} aria-label="Clear date filter">
          <X className="h-4 w-4" />
          Clear
        </Button>
      )}
    </div>
  )
}
