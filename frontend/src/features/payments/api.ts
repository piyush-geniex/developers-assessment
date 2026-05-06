import type {
  ExclusionReason,
  PaymentConfirmRequest,
  PaymentPreview,
  PaymentConfirmation,
  PaymentPreviewParams,
} from "./types";
import { API_BASE_URL, getHeaders, parseError } from "../../lib/apiClient.ts";

function mapPaymentPreviewItemWire(it: Record<string, unknown>) {
  return {
    id: String(it.id),
    taskTitle: String(it.task_title),
    freelancerId: String(it.freelancer_id),
    freelancerName: String(it.freelancer_name),
    totalMinutes: Number(it.total_minutes),
    totalAmountCents: Number(it.total_amount_cents),
    isExcluded: Boolean(it.is_excluded),
    exclusionReason:
      typeof it.exclusion_reason === "string" || it.exclusion_reason === null
        ? (it.exclusion_reason as ExclusionReason | null)
        : null,
  };
}

function mapPaymentPreviewWire(wire: Record<string, unknown>): PaymentPreview {
  const incl = Array.isArray(wire.included)
    ? wire.included.map((x) =>
        mapPaymentPreviewItemWire(x as Record<string, unknown>),
      )
    : [];
  const excl = Array.isArray(wire.excluded)
    ? wire.excluded.map((x) =>
        mapPaymentPreviewItemWire(x as Record<string, unknown>),
      )
    : [];
  return {
    included: incl,
    excluded: excl,
    grossTotalCents: Number(wire.gross_total_cents),
    netTotalCents: Number(wire.net_total_cents),
    includedCount: Number(wire.included_count),
    excludedCount: Number(wire.excluded_count),
  };
}

function mapPaymentConfirmationWire(
  wire: Record<string, unknown>,
): PaymentConfirmation {
  return {
    batchId: String(wire.batch_id),
    batchReference: String(wire.batch_reference),
    totalAmountCents: Number(wire.total_amount_cents),
    includedCount: Number(wire.included_count),
    excludedCount: Number(wire.excluded_count),
    status: String(wire.status) as PaymentConfirmation["status"],
    confirmedAt: String(wire.confirmed_at),
  };
}

export const previewPayment = async (
  params: PaymentPreviewParams,
): Promise<PaymentPreview> => {
  const url = `${API_BASE_URL}/api/v1/payments/preview`;
  const response = await fetch(url, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      worklog_ids: params.worklogIds,
      excluded_worklog_ids: params.excludedWorklogIds,
      excluded_freelancer_ids: params.excludedFreelancerIds,
    }),
  });

  if (!response.ok) {
    throw new Error(await parseError(response, "Failed to preview payment"));
  }

  const wire = (await response.json()) as Record<string, unknown>;
  return mapPaymentPreviewWire(wire);
};

export const confirmPayment = async (
  params: PaymentConfirmRequest,
): Promise<PaymentConfirmation> => {
  const url = `${API_BASE_URL}/api/v1/payments/confirm`;
  const response = await fetch(url, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      worklog_ids: params.worklogIds,
      excluded_worklog_ids: params.excludedWorklogIds,
      excluded_freelancer_ids: params.excludedFreelancerIds,
      start_date: params.startDate,
      end_date: params.endDate,
    }),
  });

  if (!response.ok) {
    throw new Error(await parseError(response, "Failed to confirm payment"));
  }

  const wire = (await response.json()) as Record<string, unknown>;
  return mapPaymentConfirmationWire(wire);
};
