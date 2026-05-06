import {
  WorklogDetail,
  WorklogListParams,
  WorklogsListResponse,
  WorklogListItem,
  WorklogStatus,
  CursorPagination,
  TimeEntry,
} from "./types.ts";
import { API_BASE_URL, getHeaders, parseError } from "../../lib/apiClient.ts";

function mapPaginationWire(wire: unknown): CursorPagination {
  if (!wire || typeof wire !== "object") {
    return {
      limit: 20,
      nextCursor: null,
      prevCursor: null,
      hasMore: false,
    };
  }
  const p = wire as Record<string, unknown>;
  return {
    limit: typeof p.limit === "number" ? p.limit : 20,
    nextCursor:
      typeof p.next_cursor === "string" || p.next_cursor === null
        ? (p.next_cursor as string | null)
        : null,
    prevCursor:
      typeof p.prev_cursor === "string" || p.prev_cursor === null
        ? (p.prev_cursor as string | null)
        : null,
    hasMore: Boolean(p.has_more),
  };
}

type WorklogListItemWire = Record<string, unknown>;

function mapWorklogListItemWire(w: WorklogListItemWire): WorklogListItem {
  return {
    id: String(w.id),
    taskId: String(w.task_id),
    taskTitle: String(w.task_title),
    freelancerId: String(w.freelancer_id),
    freelancerName: String(w.freelancer_name),
    freelancerEmail: String(w.freelancer_email),
    periodStart: String(w.period_start),
    periodEnd: String(w.period_end),
    totalMinutes: Number(w.total_minutes),
    totalAmountCents: Number(w.total_amount_cents),
    remittanceStatus: String(w.remittance_status) as WorklogStatus,
    hourlyRateCents: Number(w.hourly_rate_cents),
    isExcluded: Boolean(w.is_excluded),
    excludedByFreelancer: Boolean(w.excluded_by_freelancer),
    exclusionReason:
      typeof w.exclusion_reason === "string" || w.exclusion_reason === null
        ? (w.exclusion_reason as string | null)
        : null,
    createdAt: String(w.created_at),
    updatedAt: String(w.updated_at),
  };
}

function mapTimeEntryWire(e: Record<string, unknown>): TimeEntry {
  return {
    id: String(e.id),
    startedAt: String(e.started_at),
    endedAt: String(e.ended_at),
    durationMinutes: Number(e.duration_minutes),
    description:
      typeof e.description === "string" || e.description === null
        ? (e.description as string | null)
        : null,
    createdAt: String(e.created_at),
  };
}

function mapWorklogDetailWire(d: Record<string, unknown>): WorklogDetail {
  const entriesRaw = Array.isArray(d.time_entries)
    ? (d.time_entries as Record<string, unknown>[])
    : [];
  return {
    id: String(d.id),
    taskId: String(d.task_id),
    taskTitle: String(d.task_title),
    taskDescription:
      typeof d.task_description === "string" || d.task_description === null
        ? (d.task_description as string | null)
        : null,
    freelancerId: String(d.freelancer_id),
    freelancerName: String(d.freelancer_name),
    freelancerEmail: String(d.freelancer_email),
    hourlyRateCents: Number(d.hourly_rate_cents),
    totalMinutes: Number(d.total_minutes),
    totalAmountCents: Number(d.total_amount_cents),
    remittanceStatus: String(d.remittance_status) as WorklogStatus,
    timeEntries: entriesRaw.map(mapTimeEntryWire),
  };
}

const buildWorklogsSearchParams = (
  params: WorklogListParams,
): URLSearchParams => {
  const queryParams = new URLSearchParams();

  if (params.startDate) queryParams.set("start_date", params.startDate);
  if (params.endDate) queryParams.set("end_date", params.endDate);
  if (params.remittanceStatus)
    queryParams.set("remittance_status", params.remittanceStatus);
  if (params.cursor) queryParams.set("cursor", params.cursor);
  if (typeof params.limit === "number")
    queryParams.set("limit", params.limit.toString());

  return queryParams;
};

const buildWorklogsUrl = (
  apiBaseUrl: string,
  params: WorklogListParams,
): string => {
  const qs = buildWorklogsSearchParams(params).toString();
  const base = `${apiBaseUrl}/api/v1/worklogs/list-all-worklogs`;

  return qs ? `${base}?${qs}` : base;
};

export const listWorklogs = async (
  params: WorklogListParams,
): Promise<WorklogsListResponse> => {
  const url = buildWorklogsUrl(API_BASE_URL, params);
  const response = await fetch(url, { headers: getHeaders() });

  if (!response.ok) {
    throw new Error(await parseError(response, "Failed to fetch worklogs"));
  }

  const result = (await response.json()) as {
    data?: WorklogListItemWire[];
    pagination?: unknown;
  };
  const data = Array.isArray(result?.data)
    ? result.data.map(mapWorklogListItemWire)
    : [];

  return {
    data,
    pagination: mapPaginationWire(result?.pagination),
  };
};

export const getWorklogDetail = async (
  worklogId: string,
): Promise<WorklogDetail> => {
  const url = `${API_BASE_URL}/api/v1/worklogs/${worklogId}`;
  const response = await fetch(url, { headers: getHeaders() });

  if (!response.ok) {
    throw new Error(
      await parseError(response, "Failed to fetch worklog detail"),
    );
  }

  const result = (await response.json()) as { data?: Record<string, unknown> };
  if (!result?.data || typeof result.data !== "object") {
    throw new Error("Invalid worklog detail response");
  }
  return mapWorklogDetailWire(result.data);
};
