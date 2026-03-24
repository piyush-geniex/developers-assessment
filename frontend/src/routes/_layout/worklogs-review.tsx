import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { useWorklogs } from "@/features/worklogs/hooks/useWorklogs";

type ReviewSearch = {
  startDate?: string;
  endDate?: string;
  selectedIds?: string;
  excludedWorklogIds?: string;
  excludedFreelancerIds?: string;
};

export const Route = createFileRoute("/_layout/worklogs-review")({
  validateSearch: (search: Record<string, unknown>): ReviewSearch => ({
    startDate:
      typeof search.startDate === "string" ? search.startDate : undefined,
    endDate: typeof search.endDate === "string" ? search.endDate : undefined,
    selectedIds:
      typeof search.selectedIds === "string" ? search.selectedIds : "",
    excludedWorklogIds:
      typeof search.excludedWorklogIds === "string"
        ? search.excludedWorklogIds
        : "",
    excludedFreelancerIds:
      typeof search.excludedFreelancerIds === "string"
        ? search.excludedFreelancerIds
        : "",
  }),
  component: WorklogsReviewPage,
  head: () => ({
    meta: [
      {
        title: "Worklogs Review - FastAPI Cloud",
      },
    ],
  }),
});

function WorklogsReviewPage() {
  const search = Route.useSearch();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isBatchConfirmed, setIsBatchConfirmed] = useState(false);

  const filter = {
    startDate: search.startDate || undefined,
    endDate: search.endDate || undefined,
  };

  const selectedIds = splitCsv(search.selectedIds);
  const excludedWorklogIds = splitCsv(search.excludedWorklogIds);
  const excludedFreelancerIds = splitCsv(search.excludedFreelancerIds);

  const { data = [], isLoading } = useWorklogs(filter);

  const includedWorklogs = useMemo(() => {
    return data.filter(
      (worklog) =>
        selectedIds.includes(worklog.id) &&
        !excludedWorklogIds.includes(worklog.id) &&
        !excludedFreelancerIds.includes(worklog.freelancerId),
    );
  }, [data, selectedIds, excludedWorklogIds, excludedFreelancerIds]);

  const totalHours = includedWorklogs.reduce(
    (sum, worklog) => sum + worklog.totalHours,
    0,
  );

  const totalAmount = includedWorklogs.reduce(
    (sum, worklog) => sum + worklog.totalEarnings,
    0,
  );

  function handleConfirmBatch() {
    setIsBatchConfirmed(true);
    setIsConfirmOpen(false);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Payment Review</h1>
          <p className="text-muted-foreground">
            Review included worklogs and time entries before confirming payment.
          </p>
        </div>

        <Link to="/worklogs" className="rounded-md border px-4 py-2 text-sm">
          Back to Worklogs
        </Link>
      </div>

      {isBatchConfirmed ? (
        <div className="rounded-lg border border-green-500/40 bg-green-500/10 p-4">
          <p className="font-semibold text-green-400">
            Payment batch confirmed successfully
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Batch includes {includedWorklogs.length} worklogs for $
            {totalAmount.toFixed(2)} across {totalHours.toFixed(2)} hours.
          </p>
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Included Worklogs</p>
          <p className="mt-2 text-2xl font-bold">{includedWorklogs.length}</p>
        </div>

        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Total Hours</p>
          <p className="mt-2 text-2xl font-bold">{totalHours.toFixed(2)}</p>
        </div>

        <div className="rounded-lg border p-4">
          <p className="text-sm text-muted-foreground">Total Amount</p>
          <p className="mt-2 text-2xl font-bold">${totalAmount.toFixed(2)}</p>
        </div>
      </div>

      <div className="rounded-lg border p-4">
        {isLoading ? (
          <p className="text-sm text-muted-foreground">
            Loading payment review...
          </p>
        ) : includedWorklogs.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No included worklogs in this payment batch.
          </p>
        ) : (
          <div className="space-y-4">
            {includedWorklogs.map((worklog) => (
              <div key={worklog.id} className="rounded-lg border p-4">
                <div className="mb-3">
                  <h2 className="font-semibold">{worklog.taskName}</h2>
                  <p className="text-sm text-muted-foreground">
                    {worklog.projectName} • {worklog.freelancer.name}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {worklog.totalHours.toFixed(2)} hrs • $
                    {worklog.totalEarnings.toFixed(2)}
                  </p>
                </div>

                <div className="space-y-2">
                  {worklog.timeEntries.map((entry) => (
                    <div key={entry.id} className="rounded-md border p-3">
                      <div className="flex items-center justify-between text-sm">
                        <span>{entry.date}</span>
                        <span>{entry.hours.toFixed(2)} hrs</span>
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {entry.note}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsConfirmOpen(true)}
          disabled={includedWorklogs.length === 0 || isBatchConfirmed}
          className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
        >
          {isBatchConfirmed ? "Batch Confirmed" : "Confirm Payment Batch"}
        </button>
      </div>

      {isConfirmOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-xl border bg-background p-6 shadow-xl">
            <div className="space-y-2">
              <h2 className="text-xl font-semibold">Confirm Payment Batch</h2>
              <p className="text-sm text-muted-foreground">
                You are about to confirm payment for{" "}
                <span className="font-medium text-foreground">
                  {includedWorklogs.length} worklogs
                </span>
                .
              </p>
              <p className="text-sm text-muted-foreground">
                Total hours:{" "}
                <span className="font-medium text-foreground">
                  {totalHours.toFixed(2)}
                </span>
              </p>
              <p className="text-sm text-muted-foreground">
                Total amount:{" "}
                <span className="font-medium text-foreground">
                  ${totalAmount.toFixed(2)}
                </span>
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsConfirmOpen(false)}
                className="rounded-md border px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmBatch}
                className="rounded-md bg-primary px-4 py-2 text-primary-foreground"
              >
                Confirm Payment
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function splitCsv(value?: string) {
  if (!value) return [];
  return value.split(",").filter(Boolean);
}
