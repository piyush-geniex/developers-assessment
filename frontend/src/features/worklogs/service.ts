import { freelancers } from "./data/freelancers";
import { timeEntries } from "./data/timeEntries";
import { worklogs } from "./data/worklogs";
import type {
  DateRangeFilter,
  PaymentBatchSummary,
  WorklogWithRelations,
} from "./types";

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

function isWithinRange(date: string, filter?: DateRangeFilter) {
  if (!filter?.startDate && !filter?.endDate) return true;

  const current = new Date(date).getTime();
  const start = filter.startDate
    ? new Date(filter.startDate).getTime()
    : -Infinity;
  const end = filter.endDate ? new Date(filter.endDate).getTime() : Infinity;

  return current >= start && current <= end;
}

export async function fetchWorklogs(
  filter?: DateRangeFilter,
): Promise<WorklogWithRelations[]> {
  await delay();

  return worklogs.map((worklog) => {
    const freelancer = freelancers.find((f) => f.id === worklog.freelancerId)!;
    const entries = timeEntries.filter(
      (entry) =>
        entry.worklogId === worklog.id &&
        entry.billable &&
        isWithinRange(entry.date, filter),
    );

    const totalHours = entries.reduce((sum, entry) => sum + entry.hours, 0);
    const totalEarnings = totalHours * freelancer.hourlyRate;

    return {
      ...worklog,
      freelancer,
      timeEntries: entries,
      totalHours,
      totalEarnings,
    };
  });
}

export async function fetchWorklogById(id: string) {
  const all = await fetchWorklogs();
  return all.find((worklog) => worklog.id === id) ?? null;
}

export async function buildPaymentSummary(params: {
  selectedWorklogIds: string[];
  excludedWorklogIds: string[];
  excludedFreelancerIds: string[];
  filter?: DateRangeFilter;
}): Promise<PaymentBatchSummary> {
  const rows = await fetchWorklogs(params.filter);

  const included = rows.filter(
    (row) =>
      params.selectedWorklogIds.includes(row.id) &&
      !params.excludedWorklogIds.includes(row.id) &&
      !params.excludedFreelancerIds.includes(row.freelancerId),
  );

  const totalHours = included.reduce((sum, row) => sum + row.totalHours, 0);
  const totalAmount = included.reduce((sum, row) => sum + row.totalEarnings, 0);

  return {
    selectedWorklogIds: params.selectedWorklogIds,
    excludedWorklogIds: params.excludedWorklogIds,
    excludedFreelancerIds: params.excludedFreelancerIds,
    totalHours,
    totalAmount,
    itemCount: included.length,
  };
}
