import { CheckCircle2, XCircle } from "lucide-react";
import { formatCurrency } from "../utils/format";
import { WorklogListItem } from "../types";

export interface ReviewSummaryPanelProps {
  worklogs: WorklogListItem[];
  selectedIds: Set<string>;
  excludedFreelancerIds: Set<string>;
  excludedWorklogIds: Set<string>;
  includedWorklogs: WorklogListItem[];
  excludedWorklogs: WorklogListItem[];
  payableAmount: number;
  onClearExclusions: () => void;
  onClearAll: () => void;
  onClearSelection: () => void;
  onExcludeWorklog: (worklogId: string) => void;
  onExcludeFreelancer: (freelancerId: string) => void;
  onProcessPayment: () => void;
}

export const ReviewSummaryPanel = ({
  worklogs,
  selectedIds,
  excludedFreelancerIds,
  excludedWorklogIds,
  includedWorklogs,
  excludedWorklogs,
  payableAmount,
  onClearExclusions,
  onClearAll,
  onClearSelection,
  onExcludeWorklog,
  onExcludeFreelancer,
  onProcessPayment,
}: ReviewSummaryPanelProps) => {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-semibold text-gray-900">Review Summary</h3>
        {(selectedIds.size > 0 || excludedFreelancerIds.size > 0) && (
          <button
            onClick={onClearAll}
            className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between py-2.5 border-b border-gray-100">
          <span className="text-sm text-gray-600">Total Considered</span>
          <span className="text-sm font-semibold text-gray-900">
            {selectedIds.size}
          </span>
        </div>

        <div className="flex items-center justify-between py-2.5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            <span className="text-sm text-gray-600">Payable</span>
          </div>
          <span className="text-sm font-semibold text-green-600">
            {includedWorklogs.length}
          </span>
        </div>

        <div className="flex items-center justify-between py-2.5">
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">Excluded</span>
          </div>
          <span className="text-sm font-semibold text-gray-500">
            {excludedWorklogs.length}
          </span>
        </div>

        <div className="pt-4 border-t-2 border-gray-200">
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Total Payable
            </span>
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-1">
            {formatCurrency(payableAmount)}
          </div>
        </div>

        {(excludedWorklogIds.size > 0 || excludedFreelancerIds.size > 0) && (
          <div className="pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-gray-900">
                Active Exclusions
              </h4>
              <button
                onClick={onClearExclusions}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors"
              >
                Clear exclusions
              </button>
            </div>
            <ul className="space-y-2 text-sm text-gray-900">
              {Array.from(excludedWorklogIds)
                .filter((id) => {
                  const row = worklogs.find((w) => w.id === id);
                  if (!row) return true;
                  const coveredByFreelancerExclusion =
                    excludedFreelancerIds.has(row.freelancerId) &&
                    row.remittanceStatus !== "paid";
                  return !coveredByFreelancerExclusion;
                })
                .map((id) => {
                  const row = worklogs.find((w) => w.id === id);
                  const label =
                    row?.taskTitle ??
                    `Worklog ${id.slice(0, 8).toUpperCase()}…`;
                  return (
                    <li
                      key={id}
                      className="flex items-start justify-between gap-3 py-1"
                    >
                      <span className="min-w-0 leading-snug">
                        <span className="text-gray-500 mr-1.5">•</span>
                        {label}
                      </span>
                      <button
                        type="button"
                        onClick={() => onExcludeWorklog(id)}
                        className="shrink-0 text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
                      >
                        Undo
                      </button>
                    </li>
                  );
                })}
              {Array.from(excludedFreelancerIds).map((freelancerId) => {
                const row = worklogs.find((w) => w.freelancerId === freelancerId);
                const name = row?.freelancerName ?? "Unknown freelancer";
                const unpaidForFreelancer = worklogs.filter(
                  (w) =>
                    w.freelancerId === freelancerId &&
                    w.remittanceStatus !== "paid",
                );
                return (
                  <li
                    key={`f-${freelancerId}`}
                    className="flex flex-col gap-2 py-1"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="min-w-0 text-sm font-medium text-gray-900 leading-snug">
                        <span className="text-gray-500 font-normal mr-1.5">
                          •
                        </span>
                        {name}
                        <span className="text-gray-500 font-normal">
                          {" "}
                          (freelancer excluded)
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onExcludeFreelancer(freelancerId)}
                        className="shrink-0 text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
                      >
                        Undo
                      </button>
                    </div>
                    {unpaidForFreelancer.length > 0 ? (
                      <ul className="ml-8 space-y-1.5 border-l-2 border-gray-200 pl-4">
                        {unpaidForFreelancer.map((w) => (
                          <li
                            key={w.id}
                            className="text-sm text-gray-600 leading-snug"
                          >
                            <span className="text-gray-400 mr-2">·</span>
                            {w.taskTitle}
                            {w.remittanceStatus !== "pending" && (
                              <span className="text-gray-400 text-xs capitalize ml-1">
                                ({w.remittanceStatus})
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="ml-8 text-xs text-gray-500 pl-4 border-l-2 border-gray-200">
                        No unpaid worklogs for this freelancer in the current
                        list.
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className="pt-4 space-y-2">
          <button
            onClick={onProcessPayment}
            disabled={includedWorklogs.length === 0}
            className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            {includedWorklogs.length === 0
              ? "No worklogs to process"
              : `Review & Process Payment`}
          </button>
          {selectedIds.size > 0 &&
            !(
              includedWorklogs.length === 0 &&
              (excludedWorklogIds.size > 0 || excludedFreelancerIds.size > 0)
            ) && (
              <button
                onClick={onClearSelection}
                className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Clear Selection
              </button>
            )}
        </div>
      </div>
    </div>
  );
};
