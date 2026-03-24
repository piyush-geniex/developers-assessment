import { useNavigate } from "@tanstack/react-router"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import type { Worklog } from "@/data/mockPaymentData"

interface WorklogTableProps {
  worklogs: Worklog[]
  selectedWorklogs: Set<string>
  onSelectWorklog: (worklogId: string, checked: boolean) => void
}

export default function WorklogTable({
  worklogs,
  selectedWorklogs,
  onSelectWorklog,
}: WorklogTableProps) {
  const navigate = useNavigate()

  if (worklogs.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No worklogs found for the selected date range.</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left py-3 px-4 font-medium w-12"></th>
            <th className="text-left py-3 px-4 font-medium">Freelancer</th>
            <th className="text-left py-3 px-4 font-medium">Task</th>
            <th className="text-right py-3 px-4 font-medium">Hours</th>
            <th className="text-right py-3 px-4 font-medium">Rate/hr</th>
            <th className="text-right py-3 px-4 font-medium">Total Earnings</th>
            <th className="text-right py-3 px-4 font-medium">Period</th>
            <th className="text-center py-3 px-4 font-medium">Action</th>
          </tr>
        </thead>
        <tbody>
          {worklogs.map((worklog) => (
            <tr key={worklog.id} className="border-b hover:bg-muted/50">
              <td className="py-3 px-4">
                <Checkbox
                  checked={selectedWorklogs.has(worklog.id)}
                  onCheckedChange={(checked) =>
                    onSelectWorklog(worklog.id, checked === true)
                  }
                  aria-label={`Select worklog for ${worklog.freelancerName}`}
                />
              </td>
              <td className="py-3 px-4">
                <div>
                  <p className="font-medium">{worklog.freelancerName}</p>
                  <p className="text-xs text-muted-foreground">ID: {worklog.freelancerId}</p>
                </div>
              </td>
              <td className="py-3 px-4">{worklog.taskName}</td>
              <td className="py-3 px-4 text-right font-medium">{worklog.totalHours}h</td>
              <td className="py-3 px-4 text-right">${worklog.hourlyRate}/h</td>
              <td className="py-3 px-4 text-right font-semibold text-green-600">
                ${worklog.totalEarnings.toFixed(2)}
              </td>
              <td className="py-3 px-4 text-right text-xs text-muted-foreground">
                <div>
                  {new Date(worklog.startDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </div>
                <div>
                  {new Date(worklog.endDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </div>
              </td>
              <td className="py-3 px-4 text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    navigate({ to: `/payments/${worklog.id}` })
                  }
                  aria-label={`View details for ${worklog.freelancerName} - ${worklog.taskName}`}
                >
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
