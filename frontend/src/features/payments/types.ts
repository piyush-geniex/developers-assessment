export type PaymentBatchStatus = "DRAFT" | "CONFIRMED" | "FAILED" | "CANCELLED";

export type ExclusionReason = "MANUALLY_BY_WORKLOG" | "MANUALLY_BY_FREELANCER";

export interface PaymentPreviewRequest {
  worklogIds: string[];
  excludedWorklogIds: string[];
  excludedFreelancerIds: string[];
}

export interface WorklogPreviewItem {
  id: string;
  taskTitle: string;
  freelancerId: string;
  freelancerName: string;
  totalMinutes: number;
  totalAmountCents: number;
  isExcluded: boolean;
  exclusionReason: ExclusionReason | null;
}

export interface PaymentPreview {
  included: WorklogPreviewItem[];
  excluded: WorklogPreviewItem[];
  grossTotalCents: number;
  netTotalCents: number;
  includedCount: number;
  excludedCount: number;
}

export interface PaymentPreviewParams {
  worklogIds: string[];
  excludedWorklogIds: string[];
  excludedFreelancerIds: string[];
}

export interface PaymentConfirmRequest {
  worklogIds: string[];
  excludedWorklogIds: string[];
  excludedFreelancerIds: string[];
  startDate: string;
  endDate: string;
}

export interface PaymentConfirmation {
  batchId: string;
  batchReference: string;
  totalAmountCents: number;
  includedCount: number;
  excludedCount: number;
  status: PaymentBatchStatus;
  confirmedAt: string;
}

export interface PaymentBatch {
  id: string;
  grossTotalCents: number;
  netTotalCents: number;
}
