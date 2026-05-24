import { EllipsisVertical } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function WorklogActionsMenu({
  worklogId,
  isExcluded,
  isExcludedByFreelancer,
  onOpenDetails,
  onToggleExcludeWorklog,
}: {
  worklogId: string
  isExcluded: boolean
  isExcludedByFreelancer: boolean
  onOpenDetails?: (worklogId: string) => void
  onToggleExcludeWorklog?: (worklogId: string) => void
}) {
  const [open, setOpen] = useState(false)

  const handleOpenDetails = () => {
    onOpenDetails?.(worklogId)
    setOpen(false)
  }

  const handleToggleExclude = () => {
    onToggleExcludeWorklog?.(worklogId)
    setOpen(false)
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open worklog actions">
          <EllipsisVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleOpenDetails}>
          View details
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={handleToggleExclude}
          disabled={isExcludedByFreelancer}
        >
          {isExcluded ? "Include worklog" : "Exclude worklog"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
