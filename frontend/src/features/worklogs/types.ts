export type RemittanceStatus = "UNREMITTED" | "REMITTED";

export type WorklogStatus = "pending" | "paid" | "excluded";

export type WorklogListFilterTab = "all" | "pending" | "paid";

export interface CursorPagination {
  limit: number;
  nextCursor: string | null;
  prevCursor: string | null;
  hasMore: boolean;
}

export interface WorklogListItem {
  id: string;
  taskId: string;
  taskTitle: string;
  freelancerId: string;
  freelancerName: string;
  freelancerEmail: string;
  periodStart: string;
  periodEnd: string;
  totalMinutes: number;
  totalAmountCents: number;
  remittanceStatus: WorklogStatus;
  hourlyRateCents: number;
  isExcluded: boolean;
  excludedByFreelancer: boolean;
  exclusionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TimeEntry {
  id: string;
  startedAt: string;
  endedAt: string;
  durationMinutes: number;
  description: string | null;
  createdAt: string;
}

export interface WorklogDetail {
  id: string;
  taskId: string;
  taskTitle: string;
  taskDescription: string | null;
  freelancerId: string;
  freelancerName: string;
  freelancerEmail: string;
  hourlyRateCents: number;
  totalMinutes: number;
  totalAmountCents: number;
  remittanceStatus: WorklogStatus;
  timeEntries: TimeEntry[];
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
}

export interface WorklogsListResponse {
  data: WorklogListItem[];
  pagination: CursorPagination;
}

export interface WorklogsDetailResponse {
  data: WorklogDetail;
}

export interface WorklogListParams {
  startDate?: string;
  endDate?: string;
  remittanceStatus?: RemittanceStatus;
  limit?: number;
  cursor?: string | null;
}

export interface UseInfiniteWorklogsParams {
  activeTab: WorklogListFilterTab;
  startDate?: string;
  endDate?: string;
  limit?: number;
}
