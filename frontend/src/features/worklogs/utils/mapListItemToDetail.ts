import type { WorklogListItem, WorklogDetail } from "../types.ts";

/** Opens the detail modal even when the detail API fails (e.g. offline / RLS). */
export function worklogDetailFromListItem(row: WorklogListItem): WorklogDetail {
  return {
    id: row.id,
    taskId: row.taskId,
    taskTitle: row.taskTitle,
    taskDescription: null,
    freelancerId: row.freelancerId,
    freelancerName: row.freelancerName,
    freelancerEmail: row.freelancerEmail,
    hourlyRateCents: row.hourlyRateCents,
    totalMinutes: row.totalMinutes,
    totalAmountCents: row.totalAmountCents,
    remittanceStatus: row.remittanceStatus,
    timeEntries: [],
  };
}
