import type { ExclusionReason } from "../types.ts";

const LABELS: Record<ExclusionReason, string> = {
  MANUALLY_BY_WORKLOG: "Manually by Worklog",
  MANUALLY_BY_FREELANCER: "Manually by Freelancer",
};

export function formatExclusionReason(
  reason: ExclusionReason | null | undefined,
): string {
  if (reason == null) return "—";
  if (reason in LABELS) return LABELS[reason as ExclusionReason];
  return reason
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");
}
