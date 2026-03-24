import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { DataTable } from "@/components/Common/DataTable";
import {
  getColumns,
  type WorklogTableRow,
} from "@/components/Worklogs/columns";
import { WorklogsFilters } from "@/components/Worklogs/WorklogsFilters";
import { useWorklogs } from "@/features/worklogs/hooks/useWorklogs";

export const Route = createFileRoute("/_layout/worklogs")({
  component: WorklogsPage,
  head: () => ({
    meta: [
      {
        title: "Worklogs - FastAPI Cloud",
      },
    ],
  }),
});

function WorklogsPage() {
  const navigate = useNavigate();

  const [filter, setFilter] = useState<{
    startDate?: string;
    endDate?: string;
  }>({});

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [excludedWorklogIds, setExcludedWorklogIds] = useState<string[]>([]);
  const [excludedFreelancerIds, setExcludedFreelancerIds] = useState<string[]>(
    [],
  );
  const [activeWorklogId, setActiveWorklogId] = useState<string | null>(null);

  const { data = [], isLoading } = useWorklogs(filter);

  const tableData: WorklogTableRow[] = useMemo(() => {
    return data.map((worklog) => ({
      id: worklog.id,
      taskId: worklog.taskId,
      taskName: worklog.taskName,
      projectName: worklog.projectName,
      freelancerId: worklog.freelancerId,
      freelancerName: worklog.freelancer.name,
      freelancerEmail: worklog.freelancer.email,
      hourlyRate: worklog.freelancer.hourlyRate,
      totalHours: worklog.totalHours,
      totalEarnings: worklog.totalEarnings,
      entriesCount: worklog.timeEntries.length,
      status: worklog.status,
      submittedAt: worklog.submittedAt,
    }));
  }, [data]);

  const activeWorklog =
    data.find((item) => item.id === activeWorklogId) ?? null;

  const includedSelection = data.filter(
    (worklog) =>
      selectedIds.includes(worklog.id) &&
      !excludedWorklogIds.includes(worklog.id) &&
      !excludedFreelancerIds.includes(worklog.freelancerId),
  );

  const reviewReadyCount = includedSelection.length;

  const selectedTotalAmount = includedSelection.reduce(
    (sum, worklog) => sum + worklog.totalEarnings,
    0,
  );

  const selectedTotalHours = includedSelection.reduce(
    (sum, worklog) => sum + worklog.totalHours,
    0,
  );

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function toggleExcludeWorklog(id: string) {
    setExcludedWorklogIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function toggleExcludeFreelancer(freelancerId: string) {
    setExcludedFreelancerIds((prev) =>
      prev.includes(freelancerId)
        ? prev.filter((item) => item !== freelancerId)
        : [...prev, freelancerId],
    );
  }

  const columns = useMemo(
    () =>
      getColumns({
        selectedIds,
        excludedWorklogIds,
        excludedFreelancerIds,
        onToggleSelect: toggleSelect,
        onToggleExcludeWorklog: toggleExcludeWorklog,
        onToggleExcludeFreelancer: toggleExcludeFreelancer,
        onViewDetails: setActiveWorklogId,
      }),
    [selectedIds, excludedWorklogIds, excludedFreelancerIds],
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Worklogs</h1>
          <p className="text-muted-foreground">
            Review worklogs, inspect time entries, and prepare payment batches.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            navigate({
              to: "/worklogs-review",
              search: {
                startDate: filter.startDate ?? "",
                endDate: filter.endDate ?? "",
                selectedIds: selectedIds.join(","),
                excludedWorklogIds: excludedWorklogIds.join(","),
                excludedFreelancerIds: excludedFreelancerIds.join(","),
              },
            })
          }
          disabled={reviewReadyCount === 0}
          className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
        >
          Review Batch ({reviewReadyCount})
        </button>
      </div>

      <WorklogsFilters
        startDate={filter.startDate}
        endDate={filter.endDate}
        onChange={setFilter}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Visible Worklogs</p>
          <p className="mt-2 text-2xl font-bold">{tableData.length}</p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Selected Hours</p>
          <p className="mt-2 text-2xl font-bold">
            {selectedTotalHours.toFixed(2)}
          </p>
        </div>
        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Selected Amount</p>
          <p className="mt-2 text-2xl font-bold">
            ${selectedTotalAmount.toFixed(2)}
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-lg border p-4 text-sm text-muted-foreground">
          Loading worklogs...
        </div>
      ) : tableData.length === 0 ? (
        <div className="rounded-lg border p-4 text-sm text-muted-foreground">
          No worklogs found for this date range.
        </div>
      ) : (
        <div className="rounded-lg border p-2 overflow-x-auto">
          <DataTable columns={columns} data={tableData} />
        </div>
      )}

      {activeWorklog ? (
        <div className="rounded-lg border p-4">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold">
                {activeWorklog.taskName}
              </h2>
              <p className="text-sm text-muted-foreground">
                {activeWorklog.projectName} • {activeWorklog.freelancer.name}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Worklog ID: {activeWorklog.id}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveWorklogId(null)}
              className="rounded-md border px-3 py-1 text-sm"
            >
              Close
            </button>
          </div>

          <div className="mb-4 grid gap-3 md:grid-cols-4 text-sm">
            <div className="rounded-md border p-3">
              <p className="text-muted-foreground">Freelancer</p>
              <p className="font-medium">{activeWorklog.freelancer.name}</p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-muted-foreground">Hourly Rate</p>
              <p className="font-medium">
                ${activeWorklog.freelancer.hourlyRate.toFixed(2)}
              </p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-muted-foreground">Total Hours</p>
              <p className="font-medium">
                {activeWorklog.totalHours.toFixed(2)}
              </p>
            </div>
            <div className="rounded-md border p-3">
              <p className="text-muted-foreground">Total Earnings</p>
              <p className="font-medium">
                ${activeWorklog.totalEarnings.toFixed(2)}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {activeWorklog.timeEntries.map((entry) => (
              <div key={entry.id} className="rounded-md border p-3">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{entry.date}</span>
                  <span className="text-sm">{entry.hours.toFixed(2)} hrs</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {entry.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
