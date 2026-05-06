import type {
  RemittanceStatus,
  WorklogListFilterTab,
  WorklogStatus,
} from "../types";

export const mapStatusToRemittanceFilter = (
  status?: WorklogStatus,
): RemittanceStatus | undefined => {
  if (!status) return undefined;
  if (status === "pending") return "UNREMITTED";
  if (status === "paid") return "REMITTED";
  return undefined;
};

export function filterFromActiveTab(tab: WorklogListFilterTab) {
  return tab === "all" ? undefined : tab;
}
