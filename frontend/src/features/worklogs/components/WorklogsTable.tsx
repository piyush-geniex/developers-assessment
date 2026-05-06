import { useState, useEffect, Fragment } from "react";
import { WorklogListItem, WorklogDetail } from "../types.ts";
import { formatCurrency, formatMinutes, formatDate } from "../utils/format";
import { ChevronDown, ChevronRight, MoreVertical, Clock } from "lucide-react";
import { getWorklogDetail } from "../api.ts";
import { useQueryClient } from "@tanstack/react-query";
import { worklogDetailQueryKey } from "../hooks/useWorklogDetailQuery.ts";
import { getInitials, getAvatarColor } from "../utils/presentation.ts";

interface WorklogsTableProps {
  worklogs: WorklogListItem[];
  selectedIds: Set<string>;
  excludedWorklogIds: Set<string>;
  excludedFreelancerIds: Set<string>;
  onSelectionChange: (ids: Set<string>) => void;
  onExcludeWorklog: (worklogId: string, reason?: string) => void;
  onExcludeFreelancer: (freelancerId: string) => void;
  onViewDetails: (worklog: WorklogListItem) => void;
}

export const WorklogsTable = ({
  worklogs,
  selectedIds,
  excludedWorklogIds,
  excludedFreelancerIds,
  onSelectionChange,
  onExcludeWorklog,
  onExcludeFreelancer,
  onViewDetails,
}: WorklogsTableProps) => {
  const queryClient = useQueryClient();

  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  /** Freelancer exclusion applies only to non-paid worklogs (paid stays in scope). */
  const isFreelancerExclusionAffecting = (w: WorklogListItem) =>
    excludedFreelancerIds.has(w.freelancerId) && w.remittanceStatus !== "paid";

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const toAdd = worklogs.filter(
        (w) =>
          w.remittanceStatus === "pending" &&
          !excludedWorklogIds.has(w.id) &&
          !isFreelancerExclusionAffecting(w),
      );
      const newSelected = new Set(selectedIds);
      toAdd.forEach((w) => newSelected.add(w.id));
      onSelectionChange(newSelected);
    } else {
      onSelectionChange(new Set());
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedIds);
    if (checked) {
      newSelected.add(id);
    } else {
      newSelected.delete(id);
    }
    onSelectionChange(newSelected);
  };

  const eligibleWorklogs = worklogs.filter(
    (w) =>
      w.remittanceStatus === "pending" &&
      !excludedWorklogIds.has(w.id) &&
      !isFreelancerExclusionAffecting(w),
  );
  const allSelected =
    eligibleWorklogs.length > 0 &&
    eligibleWorklogs.every((w) => selectedIds.has(w.id));
  const someSelected =
    eligibleWorklogs.some((w) => selectedIds.has(w.id)) && !allSelected;

  const getStatusBadge = (worklog: WorklogListItem) => {
    const isExcludedWorklog = excludedWorklogIds.has(worklog.id);

    if (isExcludedWorklog || isFreelancerExclusionAffecting(worklog)) {
      return (
        <span className="px-2.5 py-1 text-xs font-medium rounded-md bg-gray-100 text-gray-700 border border-gray-300">
          Excluded
        </span>
      );
    }

    const daysSinceCreated = Math.floor(
      (Date.now() - new Date(worklog.createdAt).getTime()) /
        (1000 * 60 * 60 * 24),
    );

    switch (worklog.remittanceStatus) {
      case "pending":
        if (daysSinceCreated > 7) {
          return (
            <span className="px-2.5 py-1 text-xs font-medium rounded-md bg-red-100 text-red-700 border border-red-200">
              Overdue
            </span>
          );
        }
        return (
          <span className="px-2.5 py-1 text-xs font-medium rounded-md bg-yellow-100 text-yellow-700 border border-yellow-200">
            Pending
          </span>
        );
      case "excluded":
        return (
          <span className="px-2.5 py-1 text-xs font-medium rounded-md bg-gray-100 text-gray-700 border border-gray-200">
            Excluded
          </span>
        );
      case "paid":
        return (
          <span className="px-2.5 py-1 text-xs font-medium rounded-md bg-green-100 text-green-700 border border-green-200">
            Paid
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 text-xs font-medium rounded-md bg-gray-100 text-gray-700 border border-gray-200">
            {worklog.remittanceStatus}
          </span>
        );
    }
  };

  const toggleExpand = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = new Set(expandedIds);

    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
      await queryClient.prefetchQuery({
        queryKey: worklogDetailQueryKey(id),
        queryFn: () => getWorklogDetail(id),
        staleTime: 30_000,
      });
    }
    setExpandedIds(next);
  };

  const toggleMenu = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenMenuId(openMenuId === id ? null : id);
  };

  const isWorklogDisabled = (worklog: WorklogListItem) => {
    return (
      worklog.remittanceStatus === "paid" ||
      excludedWorklogIds.has(worklog.id) ||
      isFreelancerExclusionAffecting(worklog)
    );
  };

  const getRowClassName = (worklog: WorklogListItem) => {
    const isSelected = selectedIds.has(worklog.id);
    const isDisabled = isWorklogDisabled(worklog);

    if (isDisabled) {
      return "bg-gray-50 opacity-60";
    }
    if (isSelected) {
      return "bg-blue-50 hover:bg-blue-100";
    }
    return "hover:bg-gray-50";
  };

  const tableHeaderCell = (name: string) => {
    if (name === "Actions") {
      return (
        <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider w-16">
          {name}
        </th>
      );
    } else if (name === "Hours" || name === "Earnings") {
      return (
        <th className="px-4 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
          {name}
        </th>
      );
    } else if (name === "Task") {
      return (
        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
          {name}
        </th>
      );
    } else {
      return (
        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
          {name}
        </th>
      );
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full">
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50">
            <th className="px-4 py-3 text-left w-10"></th>
            <th className="px-4 py-3 text-left w-10">
              <input
                type="checkbox"
                checked={allSelected}
                ref={(input) => {
                  if (input) {
                    input.indeterminate = someSelected;
                  }
                }}
                onChange={(e) => handleSelectAll(e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
            </th>
            {[
              "Task",
              "Freelancer",
              "Period",
              "Hours",
              "Earnings",
              "Status",
              "Actions",
            ].map((header) => tableHeaderCell(header))}
          </tr>
        </thead>
        <tbody className="bg-white">
          {worklogs.map((worklog) => {
            const detail = queryClient.getQueryData<WorklogDetail>(
              worklogDetailQueryKey(worklog.id),
            );

            const queryState = queryClient.getQueryState(
              worklogDetailQueryKey(worklog.id),
            );

            const isLoadingEntries = queryState?.status === "pending";
            const timeEntries = detail?.timeEntries || [];

            const isExpanded = expandedIds.has(worklog.id);
            const isSelected = selectedIds.has(worklog.id);
            const isDisabled = isWorklogDisabled(worklog);

            const manuallyExcluded = excludedWorklogIds.has(worklog.id);
            const isRowExcluded =
              manuallyExcluded || isFreelancerExclusionAffecting(worklog);

            return (
              <Fragment key={worklog.id}>
                <tr
                  className={`border-b border-gray-100 transition-colors ${getRowClassName(worklog)}`}
                >
                  <td className="px-4 py-3.5">
                    <button
                      onClick={(e) => toggleExpand(worklog.id, e)}
                      className="p-1 hover:bg-gray-200 rounded transition-colors"
                      disabled={isDisabled}
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-gray-600" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-gray-600" />
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-3.5">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={(e) => {
                        e.stopPropagation();
                        handleSelectOne(worklog.id, e.target.checked);
                      }}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={isDisabled}
                    />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="text-sm font-medium text-gray-900">
                      {worklog.taskTitle}
                    </div>
                    <div className="text-xs text-gray-500">
                      #{worklog.id.slice(0, 8).toUpperCase()}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${getAvatarColor(worklog.freelancerId)}`}
                      >
                        <span className="text-white text-xs font-semibold">
                          {getInitials(worklog.freelancerName)}
                        </span>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {worklog.freelancerName}
                        </div>
                        <div className="text-xs text-gray-500">
                          {formatCurrency(worklog.hourlyRateCents)}/hr
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="text-sm text-gray-900">
                      {formatDate(worklog.periodStart)} –{" "}
                      {formatDate(worklog.periodEnd)}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="text-sm font-medium text-gray-900">
                      {formatMinutes(worklog.totalMinutes)}
                    </div>
                    <div className="text-xs text-gray-500">
                      {(worklog.totalMinutes / 60).toFixed(1)}h
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-right text-sm font-semibold text-gray-900">
                    {formatCurrency(worklog.totalAmountCents)}
                  </td>
                  <td className="px-4 py-3.5">{getStatusBadge(worklog)}</td>
                  <td className="px-4 py-3.5 relative">
                    <button
                      onClick={(e) => toggleMenu(worklog.id, e)}
                      className="mx-auto block p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <MoreVertical className="w-4 h-4 text-gray-600" />
                    </button>
                    {openMenuId === worklog.id && (
                      <div className="absolute right-0 mt-1 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onViewDetails(worklog);
                            setOpenMenuId(null);
                          }}
                          className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          View Full Details
                        </button>
                        {isRowExcluded && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (manuallyExcluded) {
                                onExcludeWorklog(worklog.id);
                              } else {
                                onExcludeFreelancer(worklog.freelancerId);
                              }
                              setOpenMenuId(null);
                            }}
                            className="w-full px-4 py-2 text-left text-sm text-blue-600 hover:bg-blue-50 transition-colors border-t border-gray-100"
                          >
                            Undo Exclusion
                          </button>
                        )}
                        {!isRowExcluded &&
                          worklog.remittanceStatus === "pending" && (
                            <>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onExcludeWorklog(
                                    worklog.id,
                                    "Manual exclusion",
                                  );
                                  setOpenMenuId(null);
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors border-t border-gray-100"
                              >
                                Exclude Worklog
                              </button>
                              {!excludedFreelancerIds.has(
                                worklog.freelancerId,
                              ) && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onExcludeFreelancer(worklog.freelancerId);
                                    setOpenMenuId(null);
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-gray-100"
                                >
                                  Exclude Freelancer
                                </button>
                              )}
                            </>
                          )}
                      </div>
                    )}
                  </td>
                </tr>
                {isExpanded && (
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <td colSpan={9} className="px-4 py-4">
                      <div className="ml-12 mr-4">
                        <div className="bg-white rounded-lg border border-gray-200 p-5 shadow-sm">
                          <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            Time Entries Preview
                          </h4>
                          {isLoadingEntries ? (
                            <div className="text-sm text-gray-500 py-4">
                              Loading time entries...
                            </div>
                          ) : timeEntries.length > 0 ? (
                            <div className="space-y-3">
                              {timeEntries.slice(0, 3).map((entry) => (
                                <div
                                  key={entry.id}
                                  className="flex items-start gap-4 pb-3 border-b border-gray-100 last:border-0"
                                >
                                  <div className="shrink-0 w-24">
                                    <div className="text-xs font-medium text-gray-900">
                                      {new Date(
                                        entry.startedAt,
                                      ).toLocaleDateString("en-US", {
                                        month: "short",
                                        day: "numeric",
                                        year: "numeric",
                                      })}
                                    </div>
                                  </div>
                                  <div className="shrink-0 w-20">
                                    <div className="text-xs font-medium text-gray-900">
                                      {formatMinutes(entry.durationMinutes)}
                                    </div>
                                    {/* <div className="text-xs text-gray-500">
                                      {(entry.minutes / 60).toFixed(1)}h
                                    </div> */}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="text-sm text-gray-700">
                                      {entry.description ||
                                        "No description provided"}
                                    </div>
                                  </div>
                                </div>
                              ))}
                              {timeEntries.length > 3 && (
                                <div className="text-xs text-gray-500 pt-2">
                                  + {timeEntries.length - 3} more{" "}
                                  {timeEntries.length - 3 === 1
                                    ? "entry"
                                    : "entries"}
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onViewDetails(worklog);
                                }}
                                className="mt-3 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-1"
                              >
                                View Full Details →
                              </button>
                            </div>
                          ) : (
                            <div className="text-sm text-gray-500 py-4">
                              No time entries found
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
      {worklogs.length === 0 && (
        <div className="text-center py-16 bg-white">
          <p className="text-gray-500 font-medium">No worklogs found</p>
          <p className="text-xs text-gray-400 mt-1">
            Try adjusting your filters
          </p>
        </div>
      )}
    </div>
  );
};
