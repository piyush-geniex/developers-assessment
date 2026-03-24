export type Freelancer = {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  hourlyRate: number;
  status: "active" | "inactive";
};

export type Worklog = {
  id: string;
  taskId: string;
  taskName: string;
  projectName: string;
  freelancerId: string;
  status: "open" | "ready_for_payment" | "paid";
  submittedAt: string;
};

export type TimeEntry = {
  id: string;
  worklogId: string;
  freelancerId: string;
  date: string;
  hours: number;
  note: string;
  billable: boolean;
};

export type WorklogWithRelations = Worklog & {
  freelancer: Freelancer;
  timeEntries: TimeEntry[];
  totalHours: number;
  totalEarnings: number;
};

export type DateRangeFilter = {
  startDate?: string;
  endDate?: string;
};

export type PaymentReviewItem = {
  worklogId: string;
  freelancerId: string;
  taskName: string;
  freelancerName: string;
  includedEntryIds: string[];
  totalHours: number;
  totalAmount: number;
};

export type PaymentBatchSummary = {
  selectedWorklogIds: string[];
  excludedWorklogIds: string[];
  excludedFreelancerIds: string[];
  totalHours: number;
  totalAmount: number;
  itemCount: number;
};
