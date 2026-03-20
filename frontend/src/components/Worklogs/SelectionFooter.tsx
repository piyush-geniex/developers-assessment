import { Button } from "@/components/ui/button"

interface SelectionFooterProps {
  selectedCount: number
  selectedTotal: number
  onReviewPayment: () => void
}

export function SelectionFooter({
  selectedCount,
  selectedTotal,
  onReviewPayment,
}: SelectionFooterProps) {
  if (selectedCount === 0) return null

  return (
    <div className="sticky bottom-0 flex items-center justify-end gap-4 border-t bg-background py-4">
      <span className="text-sm text-muted-foreground">
        {selectedCount} worklog{selectedCount !== 1 ? "s" : ""} selected
        &middot; ${selectedTotal.toFixed(2)}
      </span>
      <Button onClick={onReviewPayment}>Review payment &rarr;</Button>
    </div>
  )
}
