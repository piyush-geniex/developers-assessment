import { DataTable } from "@/components/Common/DataTable"
import type { ColumnDef } from "@tanstack/react-table"

import type { PaymentTableRow } from "@/components/ReviewPayment/columns"
import { Avatar, AvatarImage } from "@/components/ui/avatar"
import { Switch } from "@/components/ui/switch"
import type { Freelancer } from "@/lib/types"

interface FreelancerGroupProps {
  freelancer: Freelancer
  tableData: PaymentTableRow[]
  columns: ColumnDef<PaymentTableRow>[]
  allExcluded: boolean
  onToggleFreelancer: () => void
}

export function FreelancerGroup({
  freelancer,
  tableData,
  columns,
  allExcluded,
  onToggleFreelancer,
}: FreelancerGroupProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Avatar className="size-6">
          <AvatarImage src={freelancer.avatarUrl} alt={freelancer.name} />
        </Avatar>
        <span className="text-sm font-semibold uppercase tracking-wider">
          {freelancer.name}
        </span>
        <Switch
          checked={!allExcluded}
          onCheckedChange={onToggleFreelancer}
          aria-label={`Include all worklogs for ${freelancer.name}`}
        />
      </div>

      <DataTable
        columns={columns}
        data={tableData}
        getRowId={(row) => row.id}
      />
    </div>
  )
}
