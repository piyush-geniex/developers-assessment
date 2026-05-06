import { useState, useEffect, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { WorklogsTable } from "./WorklogsTable.tsx";
import { PaymentWorkflow } from "../../payments/components/PaymentWorkflow.tsx";
import { WorklogDetailModal } from "./WorklogDetailModal.tsx";
import type {
  WorklogDetail,
  WorklogListFilterTab,
  WorklogListItem,
} from "../types.ts";
import { worklogDetailFromListItem } from "../utils/mapListItemToDetail.ts";
import { ReviewSummaryPanel } from "./ReviewSummaryPanel.tsx";
import { InstructionCard } from "./InstructionCard.tsx";
import useInfiniteWorklogs from "../hooks/useInfiniteWorklogs.ts";
import { useWorklogDetailQuery } from "../hooks/useWorklogDetailQuery.ts";

type DateFilters = {
  startDate: string;
  endDate: string;
};

export function WorklogsPage() {
  const queryClient = useQueryClient();

  const [draftDates, setDraftDates] = useState<DateFilters>({
    startDate: "",
    endDate: "",
  });
  const [appliedDates, setAppliedDates] = useState<DateFilters>({
    startDate: "",
    endDate: "",
  });

  const [activeTab, setActiveTab] = useState<WorklogListFilterTab>("all");

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [excludedWorklogIds, setExcludedWorklogIds] = useState<Set<string>>(
    new Set(),
  );
  const [excludedFreelancerIds, setExcludedFreelancerIds] = useState<
    Set<string>
  >(new Set());

  const {
    data,
    isPending,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    error: listError,
  } = useInfiniteWorklogs({
    activeTab,
    startDate: appliedDates.startDate || undefined,
    endDate: appliedDates.endDate || undefined,
    limit: 20,
  });

  const worklogs = useMemo(
    () => data?.pages.flatMap((page) => page.data) ?? [],
    [data],
  );

  const paymentUnpaidSelectedIds = useMemo(
    () =>
      worklogs
        .filter((w) => selectedIds.has(w.id) && w.remittanceStatus !== "paid")
        .map((w) => w.id),
    [worklogs, selectedIds],
  );

  const [selectedWorklog, setSelectedWorklog] = useState<WorklogDetail | null>(
    null,
  );
  const worklogDetailQuery = useWorklogDetailQuery(selectedWorklog?.id ?? null);

  const [showPaymentWorkflow, setShowPaymentWorkflow] = useState(false);

  useEffect(() => {
    setSelectedIds(new Set());
    setExcludedWorklogIds(new Set());
    setExcludedFreelancerIds(new Set());
  }, [appliedDates.startDate, appliedDates.endDate, activeTab]);

  useEffect(() => {
    setExcludedWorklogIds((prev) => {
      const next = new Set<string>();
      for (const id of prev) {
        if (selectedIds.has(id)) next.add(id);
      }
      if (next.size === prev.size && [...next].every((id) => prev.has(id))) {
        return prev;
      }
      return next;
    });
  }, [selectedIds]);

  const handleApplyFilters = () => {
    setAppliedDates({
      startDate: draftDates.startDate,
      endDate: draftDates.endDate,
    });
  };

  const handleResetFilters = () => {
    setDraftDates({ startDate: "", endDate: "" });
    setAppliedDates({ startDate: "", endDate: "" });
    setActiveTab("all");
  };

  const handleViewDetails = (worklog: WorklogListItem) => {
    setSelectedWorklog(worklogDetailFromListItem(worklog));
  };

  const handleExcludeWorklog = (worklogId: string) => {
    const nextExcluded = new Set(excludedWorklogIds);
    if (nextExcluded.has(worklogId)) {
      nextExcluded.delete(worklogId);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(worklogId);
        return next;
      });
    } else {
      nextExcluded.add(worklogId);
      setSelectedIds((prev) => new Set(prev).add(worklogId));
    }
    setExcludedWorklogIds(nextExcluded);
  };

  const handleExcludeFreelancer = (freelancerId: string) => {
    const nextExcluded = new Set(excludedFreelancerIds);
    if (nextExcluded.has(freelancerId)) {
      nextExcluded.delete(freelancerId);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        worklogs.forEach((w) => {
          if (
            w.freelancerId === freelancerId &&
            w.remittanceStatus !== "paid"
          ) {
            next.delete(w.id);
          }
        });
        return next;
      });
    } else {
      nextExcluded.add(freelancerId);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        worklogs.forEach((w) => {
          if (
            w.freelancerId === freelancerId &&
            w.remittanceStatus !== "paid"
          ) {
            next.add(w.id);
          }
        });
        return next;
      });
    }
    setExcludedFreelancerIds(nextExcluded);
  };

  const handleProcessPayment = () => {
    if (includedWorklogs.length === 0) {
      alert("Please select at least one worklog to process");
      return;
    }
    setShowPaymentWorkflow(true);
  };

  const handlePaymentSuccess = () => {
    setShowPaymentWorkflow(false);
    setSelectedIds(new Set());
    setExcludedWorklogIds(new Set());
    setExcludedFreelancerIds(new Set());
    void queryClient.invalidateQueries({
      predicate: ({ queryKey }) =>
        Array.isArray(queryKey) && queryKey[0] === "worklogs",
    });
  };

  const handleClearExclusions = () => {
    const manualSnapshot = new Set(excludedWorklogIds);
    const freelancerSnapshot = new Set(excludedFreelancerIds);

    setExcludedWorklogIds(new Set());
    setExcludedFreelancerIds(new Set());

    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const id of manualSnapshot) {
        next.delete(id);
      }
      for (const w of worklogs) {
        if (
          freelancerSnapshot.has(w.freelancerId) &&
          w.remittanceStatus !== "paid"
        ) {
          next.delete(w.id);
        }
      }
      return next;
    });
  };

  const selectedWorklogs = useMemo(
    () => worklogs.filter((w) => selectedIds.has(w.id)),
    [worklogs, selectedIds],
  );

  const isFreelancerExclusionAffecting = (w: WorklogListItem) =>
    excludedFreelancerIds.has(w.freelancerId) && w.remittanceStatus !== "paid";

  const includedWorklogs = selectedWorklogs.filter(
    (w) => !excludedWorklogIds.has(w.id) && !isFreelancerExclusionAffecting(w),
  );

  const excludedWorklogs = selectedWorklogs.filter(
    (w) => excludedWorklogIds.has(w.id) || isFreelancerExclusionAffecting(w),
  );

  const payableAmount = includedWorklogs.reduce(
    (sum, w) => sum + w.totalAmountCents,
    0,
  );

  const listErrorMessage =
    listError == null
      ? undefined
      : listError instanceof Error
        ? listError.message
        : String(listError);

  return (
    <div className="flex flex-col min-h-0 flex-1  bg-gray-50">
      <div className="w-full mx-auto px-6 py-4">
        <div className="flex items-center justify-between pl-2 pt-2">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Payment Processing
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Batch payment workflow for freelancer worklogs
            </p>
          </div>
        </div>
      </div>

      <div className="w-full px-6 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3 flex-1">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-gray-700">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={draftDates.startDate}
                      onChange={(e) =>
                        setDraftDates((prev) => ({
                          ...prev,
                          startDate: e.target.value,
                        }))
                      }
                      className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-gray-700">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={draftDates.endDate}
                      onChange={(e) =>
                        setDraftDates((prev) => ({
                          ...prev,
                          endDate: e.target.value,
                        }))
                      }
                      className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <select
                    value={activeTab}
                    onChange={(e) =>
                      setActiveTab(e.target.value as WorklogListFilterTab)
                    }
                    className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-4 py-1.5 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={handleApplyFilters}
                    className="px-4 py-1.5 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
              {listErrorMessage && (
                <div className="px-6 py-3 bg-red-50 border-b border-red-100">
                  <p className="text-sm text-red-800">{listErrorMessage}</p>
                </div>
              )}

              {isPending ? (
                <div className="px-6 py-16 text-center">
                  <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-900 rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading worklogs...</p>
                </div>
              ) : (
                <>
                  <WorklogsTable
                    worklogs={worklogs}
                    selectedIds={selectedIds}
                    excludedWorklogIds={excludedWorklogIds}
                    excludedFreelancerIds={excludedFreelancerIds}
                    onSelectionChange={setSelectedIds}
                    onExcludeWorklog={handleExcludeWorklog}
                    onExcludeFreelancer={handleExcludeFreelancer}
                    onViewDetails={handleViewDetails}
                  />
                  {(hasNextPage ?? false) && (
                    <div className="px-6 pb-6 flex justify-center">
                      <button
                        type="button"
                        onClick={() => void fetchNextPage()}
                        disabled={isFetchingNextPage}
                        className="px-4 py-2 text-sm font-medium border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {isFetchingNextPage ? "Loading…" : "Load more"}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              <ReviewSummaryPanel
                worklogs={worklogs}
                selectedIds={selectedIds}
                excludedFreelancerIds={excludedFreelancerIds}
                excludedWorklogIds={excludedWorklogIds}
                includedWorklogs={includedWorklogs}
                excludedWorklogs={excludedWorklogs}
                payableAmount={payableAmount}
                onClearExclusions={handleClearExclusions}
                onClearAll={() => {
                  setSelectedIds(new Set());
                  handleClearExclusions();
                }}
                onClearSelection={() => setSelectedIds(new Set())}
                onExcludeWorklog={handleExcludeWorklog}
                onExcludeFreelancer={handleExcludeFreelancer}
                onProcessPayment={handleProcessPayment}
              />

              <InstructionCard />
            </div>
          </div>
        </div>
      </div>

      {selectedWorklog && (
        <WorklogDetailModal
          worklog={worklogDetailQuery.data ?? selectedWorklog}
          isEnriching={worklogDetailQuery.isPending}
          onClose={() => {
            setSelectedWorklog(null);
          }}
        />
      )}

      {showPaymentWorkflow && (
        <PaymentWorkflow
          selectedWorklogIds={paymentUnpaidSelectedIds}
          initialExcludedWorklogIds={Array.from(excludedWorklogIds)}
          initialExcludedFreelancerIds={Array.from(excludedFreelancerIds)}
          startDate={
            draftDates.startDate ||
            appliedDates.startDate ||
            new Date(0).toISOString().split("T")[0]
          }
          endDate={
            draftDates.endDate ||
            appliedDates.endDate ||
            new Date().toISOString().split("T")[0]
          }
          onClose={() => setShowPaymentWorkflow(false)}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
}
