import { Button } from "@/components/ui/button"
import { DatePicker } from "@/components/ui/date-picker"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "../ui/label"

export default function WorklogFilterDialog({
  open,
  onOpenChange,
  fromInput,
  toInput,
  appliedFromUtcDate,
  appliedToUtcDate,
  onFromInputChange,
  onToInputChange,
  onReset,
  onApply,
  applyDisabled,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  fromInput: string
  toInput: string
  appliedFromUtcDate: string
  appliedToUtcDate: string
  onFromInputChange: (next: string) => void
  onToInputChange: (next: string) => void
  onReset: () => void
  onApply: () => void
  applyDisabled: boolean
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline">Filter</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Filter eligible worklogs</DialogTitle>
          <DialogDescription>
            Eligibility is determined by each worklog&apos;s UTC period start
            date.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="from-date" className="text-sm font-medium">
              From (UTC date)
            </Label>
            <DatePicker
              id="from-date"
              value={fromInput}
              onChange={onFromInputChange}
              ariaLabel="Payment from date"
              placeholder="Select start date"
              disabled={toInput ? { after: new Date(toInput) } : undefined}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="to-date" className="text-sm font-medium">
              To (UTC date)
            </Label>
            <DatePicker
              id="to-date"
              value={toInput}
              onChange={onToInputChange}
              ariaLabel="Payment to date"
              placeholder="Select end date"
              disabled={fromInput ? { before: new Date(fromInput) } : undefined}
            />
          </div>

          <div className="text-sm text-muted-foreground">
            Current applied range:{" "}
            <span className="font-medium text-foreground">
              {appliedFromUtcDate}
            </span>{" "}
            →{" "}
            <span className="font-medium text-foreground">
              {appliedToUtcDate}
            </span>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onReset}>
            Reset
          </Button>
          <Button onClick={onApply} disabled={applyDisabled}>
            Apply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
