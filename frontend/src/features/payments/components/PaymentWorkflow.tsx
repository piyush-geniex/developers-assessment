import { useState, useEffect } from "react";
import { X, AlertCircle } from "lucide-react";
import { formatExclusionReason } from "../utils/formatExclusionReason.ts";
import { formatCurrency, formatMinutes } from "../../worklogs/utils/format.ts";
import { usePaymentPreviewMutation } from "../hooks/usePaymentPreviewMutation.ts";
import { usePaymentConfirmMutation } from "../hooks/usePaymentConfirmMutation.ts";

function mutationErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) {
    const msg = error.message.trim();
    return msg || fallback;
  }
  return fallback;
}

interface PaymentWorkflowProps {
  selectedWorklogIds: string[];
  initialExcludedWorklogIds?: string[];
  initialExcludedFreelancerIds?: string[];
  startDate: string;
  endDate: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const PaymentWorkflow = ({
  selectedWorklogIds,
  initialExcludedWorklogIds = [],
  initialExcludedFreelancerIds = [],
  startDate,
  endDate,
  onClose,
  onSuccess,
}: PaymentWorkflowProps) => {
  const previewMutation = usePaymentPreviewMutation();
  const confirmMutation = usePaymentConfirmMutation();

  const [step, setStep] = useState<"preview" | "success">("preview");

  const [excludedWorklogIds, setExcludedWorklogIds] = useState<Set<string>>(
    () => new Set(initialExcludedWorklogIds),
  );
  const [excludedFreelancerIds, setExcludedFreelancerIds] = useState<
    Set<string>
  >(() => new Set(initialExcludedFreelancerIds));

  useEffect(() => {
    previewMutation.mutate({
      worklogIds: selectedWorklogIds,
      excludedWorklogIds: Array.from(excludedWorklogIds),
      excludedFreelancerIds: Array.from(excludedFreelancerIds),
    });
  }, [selectedWorklogIds, excludedWorklogIds, excludedFreelancerIds]);

  const handleExcludeWorklog = (worklogId: string) => {
    const newExcluded = new Set(excludedWorklogIds);
    if (newExcluded.has(worklogId)) {
      newExcluded.delete(worklogId);
    } else {
      newExcluded.add(worklogId);
    }
    setExcludedWorklogIds(newExcluded);
  };

  const handleExcludeFreelancer = (freelancerId: string) => {
    const newExcluded = new Set(excludedFreelancerIds);
    if (newExcluded.has(freelancerId)) {
      newExcluded.delete(freelancerId);
    } else {
      newExcluded.add(freelancerId);
    }
    setExcludedFreelancerIds(newExcluded);
  };

  const handleConfirm = () => {
    confirmMutation.mutate(
      {
        worklogIds: selectedWorklogIds,
        excludedWorklogIds: Array.from(excludedWorklogIds),
        excludedFreelancerIds: Array.from(excludedFreelancerIds),
        startDate,
        endDate,
      },
      {
        onSuccess: () => {
          setStep("success");
        },
      },
    );
  };

  const resetMutations = () => {
    previewMutation.reset();
    confirmMutation.reset();
    setStep("preview");
  };

  const handleClose = () => {
    if (step === "success") onSuccess();
    resetMutations();
    onClose();
  };

  const handleCancel = () => {
    resetMutations();
    onClose();
  };

  const previewErrorMessage = previewMutation.isError
    ? mutationErrorMessage(previewMutation.error, "Failed to load preview")
    : null;

  const confirmErrorMessage = confirmMutation.isError
    ? mutationErrorMessage(confirmMutation.error, "Failed to confirm payment")
    : null;

  const errorMessages = [previewErrorMessage, confirmErrorMessage].filter(
    (m): m is string => m != null,
  );

  const preview = previewMutation.data;

  if (previewMutation.isPending && preview == null) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/10 backdrop-blur-[2px]">
        <div className="bg-white rounded-lg p-8">
          <p className="text-gray-600">Loading preview...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/10 p-4 backdrop-blur-[2px]">
      <div className="bg-white rounded-lg max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {step === "success" ? "Payment Confirmed" : "Review Payment Batch"}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-6 py-4">
          {errorMessages.map((msg, i) => (
            <div
              key={i}
              className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3"
            >
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{msg}</p>
            </div>
          ))}

          {step === "success" && confirmMutation.data ? (
            <div className="space-y-6">
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg
                    className="w-8 h-8 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                  Payment Batch Confirmed
                </h3>
                <p className="text-gray-600">
                  Reference:{" "}
                  <span className="font-mono font-medium">
                    {confirmMutation.data.batchReference}
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="text-center">
                  <p className="text-sm text-gray-500">Total Amount</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {formatCurrency(confirmMutation.data.totalAmountCents)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500">Included</p>
                  <p className="text-2xl font-bold text-green-600">
                    {confirmMutation.data.includedCount}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500">Excluded</p>
                  <p className="text-2xl font-bold text-gray-600">
                    {confirmMutation.data.excludedCount}
                  </p>
                </div>
              </div>
            </div>
          ) : preview ? (
              <div className="space-y-6 relative">
                {previewMutation.isPending && (
                  <div className="absolute inset-0 z-10 bg-white/60 flex items-start justify-center pt-8 pointer-events-none rounded-lg">
                    <p className="text-sm text-gray-600">Updating preview…</p>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-500">Gross Total</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(preview.grossTotalCents)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Net Total</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {formatCurrency(preview.netTotalCents)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Included</p>
                    <p className="text-xl font-semibold text-green-600">
                      {preview.includedCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Excluded</p>
                    <p className="text-xl font-semibold text-gray-600">
                      {preview.excludedCount}
                    </p>
                  </div>
                </div>

                {preview.included.length > 0 && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-3">
                      Included Worklogs ({preview.included.length})
                    </h3>
                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                              Task
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                              Freelancer
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                              Time
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                              Amount
                            </th>
                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {preview.included.map((item) => (
                            <tr key={item.id}>
                              <td className="px-4 py-3 text-sm text-gray-900">
                                {item.taskTitle}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900">
                                {item.freelancerName}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-900">
                                {formatMinutes(item.totalMinutes)}
                              </td>
                              <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                {formatCurrency(item.totalAmountCents)}
                              </td>
                              <td className="px-4 py-3 text-sm text-right">
                                <button
                                  type="button"
                                  onClick={() => handleExcludeWorklog(item.id)}
                                  className="text-red-600 hover:text-red-800 font-medium"
                                >
                                  Exclude
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {preview.excluded.length > 0 && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-3">
                      Excluded Worklogs ({preview.excluded.length})
                    </h3>
                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                              Task
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                              Freelancer
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                              Amount
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                              Reason
                            </th>
                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {preview.excluded.map((item) => (
                            <tr key={item.id} className="bg-gray-50">
                              <td className="px-4 py-3 text-sm text-gray-600">
                                {item.taskTitle}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600">
                                {item.freelancerName}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600">
                                {formatCurrency(item.totalAmountCents)}
                              </td>
                              <td className="px-4 py-3 text-sm text-gray-600">
                                {formatExclusionReason(item.exclusionReason)}
                              </td>
                              <td className="px-4 py-3 text-sm text-right">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (excludedWorklogIds.has(item.id)) {
                                      handleExcludeWorklog(item.id);
                                    } else if (
                                      excludedFreelancerIds.has(
                                        item.freelancerId,
                                      )
                                    ) {
                                      handleExcludeFreelancer(
                                        item.freelancerId,
                                      );
                                    }
                                  }}
                                  className="text-blue-600 hover:text-blue-800 font-medium"
                                >
                                  Include
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
          ) : null}
        </div>

        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
          {step === "success" ? (
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Done
              </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={
                  confirmMutation.isPending ||
                  previewMutation.isPending ||
                  !preview ||
                  preview.includedCount === 0
                }
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {confirmMutation.isPending
                  ? "Confirming..."
                  : "Confirm Payment"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
