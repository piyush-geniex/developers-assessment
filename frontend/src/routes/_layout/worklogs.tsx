import { useMemo, useState } from "react";
import type { RowSelectionState } from "@tanstack/react-table";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import type { DateRange } from "react-day-picker";

import { DataTable } from "@/components/Common/DataTable";
import {
  type WorklogTableRow,
  getWorklogColumns,
} from "@/components/Worklogs/columns";
import { DateRangeFilter } from "@/components/Worklogs/DateRangeFilter";
import { SelectionFooter } from "@/components/Worklogs/SelectionFooter";
import { TimeEntriesModal } from "@/components/Worklogs/TimeEntriesModal";
import {
  calculateEarnings,
  filterEntriesInRange,
  getFreelancer,
  getTotalHours,
} from "@/lib/helpers";
import { worklogs } from "@/lib/mock-data/worklogs";
import type { Worklog } from "@/lib/types";

export const Route = createFileRoute("/_layout/worklogs")({
  component: Worklogs,
  head: () => ({
    meta: [
      {
        title: "Worklogs",
      },
    ],
  }),
});

function getEntriesInRange(wl: Worklog, dateRange: DateRange | undefined) {
  if (!dateRange?.from || !dateRange?.to) return wl.timeEntries;
  return filterEntriesInRange(wl.timeEntries, dateRange.from, dateRange.to);
}

function Worklogs() {
  const navigate = useNavigate();
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(2025, 1, 1),
    to: new Date(2025, 2, 31),
  });
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [detailWorklog, setDetailWorklog] = useState<Worklog | null>(null);

  const filteredWorklogs = useMemo(() => {
    if (!dateRange?.from || !dateRange?.to) return worklogs;
    return worklogs.filter((wl) => getEntriesInRange(wl, dateRange).length > 0);
  }, [dateRange]);

  const tableData: WorklogTableRow[] = useMemo(
    () =>
      filteredWorklogs.map((wl) => {
        const freelancer = getFreelancer(wl.freelancerId);
        const entries = getEntriesInRange(wl, dateRange);
        return {
          id: wl.id,
          freelancerName: freelancer.name,
          freelancerAvatarUrl: freelancer.avatarUrl,
          taskTitle: wl.taskTitle,
          projectName: wl.projectName,
          hours: getTotalHours(entries),
          earnings: calculateEarnings(entries, freelancer.hourlyRate),
          entriesCount: entries.length,
        };
      }),
    [filteredWorklogs, dateRange]
  );

  const columns = useMemo(
    () =>
      getWorklogColumns({
        onViewEntries: (rowId) => {
          const wl = worklogs.find((w) => w.id === rowId);
          if (wl) setDetailWorklog(wl);
        },
      }),
    []
  );

  const handleDateRangeChange = (range: DateRange | undefined) => {
    setDateRange(range);
    setRowSelection({});
  };

  const selectedIds = Object.keys(rowSelection).filter(
    (id) => rowSelection[id]
  );

  const selectedTotal = filteredWorklogs
    .filter((wl) => rowSelection[wl.id])
    .reduce((sum, wl) => {
      const f = getFreelancer(wl.freelancerId);
      return (
        sum + calculateEarnings(getEntriesInRange(wl, dateRange), f.hourlyRate)
      );
    }, 0);

  const handleReviewPayment = () => {
    navigate({
      to: "/review-payment",
      search: {
        ids: selectedIds.join(","),
        from: dateRange?.from?.toISOString() ?? "",
        to: dateRange?.to?.toISOString() ?? "",
      },
    });
  };

  const detailFreelancer = detailWorklog
    ? getFreelancer(detailWorklog.freelancerId)
    : null;

  const detailEntries = detailWorklog
    ? getEntriesInRange(detailWorklog, dateRange)
    : [];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Worklogs</h1>
        <DateRangeFilter
          dateRange={dateRange}
          onDateRangeChange={handleDateRangeChange}
        />
      </div>

      <DataTable
        columns={columns}
        data={tableData}
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
        getRowId={(row) => row.id}
      />

      <SelectionFooter
        selectedCount={selectedIds.length}
        selectedTotal={selectedTotal}
        onReviewPayment={handleReviewPayment}
      />

      <TimeEntriesModal
        worklog={detailWorklog}
        freelancer={detailFreelancer}
        entries={detailEntries}
        onClose={() => setDetailWorklog(null)}
      />
    </div>
  );
}
