import { X, User, Mail, Clock, DollarSign, Calendar } from "lucide-react";
import { WorklogDetail } from "../types.ts";
import { formatCurrency, formatMinutes } from "../utils/format";

interface WorklogDetailModalProps {
  worklog: WorklogDetail | null;
  isEnriching?: boolean;
  onClose: () => void;
}

export const WorklogDetailModal = ({
  worklog,
  isEnriching = false,
  onClose,
}: WorklogDetailModalProps) => {
  if (!worklog) return null;

  const totalHours = (worklog.totalMinutes / 60).toFixed(2);
  const entriesPending = isEnriching && worklog.timeEntries.length === 0;

  return (
    <div
      className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-slate-900/10 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl max-w-5xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-8 py-5 border-b border-gray-200 bg-gray-50">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">
              Worklog Inspection
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Complete audit view for worklog #
              {worklog.id.slice(0, 8).toUpperCase()}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-8 py-6">
          <div className="space-y-8">
            <div className="bg-linear-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-3">
                    Task Information
                  </h3>
                  <p className="text-xl font-semibold text-gray-900 mb-2">
                    {worklog.taskTitle}
                  </p>
                  {worklog.taskDescription && (
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {worklog.taskDescription}
                    </p>
                  )}
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-3">
                    Freelancer Details
                  </h3>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-gray-400" />
                      <span className="text-base font-medium text-gray-900">
                        {worklog.freelancerName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {worklog.freelancerEmail}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div className="bg-white rounded-lg border border-gray-200 p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Clock className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Total Time
                  </h3>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {formatMinutes(worklog.totalMinutes)}
                </p>
                <p className="text-xs text-gray-500 mt-1">{totalHours} hours</p>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <DollarSign className="w-5 h-5 text-green-600" />
                  </div>
                  <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Hourly Rate
                  </h3>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(worklog.hourlyRateCents)}
                </p>
                <p className="text-xs text-gray-500 mt-1">per hour</p>
              </div>

              <div className="bg-white rounded-lg border border-gray-200 p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Calendar className="w-5 h-5 text-purple-600" />
                  </div>
                  <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Entries
                  </h3>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {entriesPending ? "—" : worklog.timeEntries.length}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {entriesPending
                    ? "loading entries"
                    : `time ${worklog.timeEntries.length === 1 ? "entry" : "entries"}`}
                </p>
              </div>

              <div className="bg-linear-to-br from-blue-500 to-indigo-600 rounded-lg p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <DollarSign className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-xs font-semibold text-white uppercase tracking-wider">
                    Total Amount
                  </h3>
                </div>
                <p className="text-2xl font-bold text-white">
                  {formatCurrency(worklog.totalAmountCents)}
                </p>
                <p className="text-xs text-blue-100 mt-1">payable amount</p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Complete Time Entry Breakdown
                </h3>
                <span className="text-sm text-gray-500">
                  {entriesPending
                    ? "Loading…"
                    : `${worklog.timeEntries.length} ${
                        worklog.timeEntries.length === 1 ? "entry" : "entries"
                      }`}
                </span>
              </div>
              <div className="border border-gray-200 rounded-lg overflow-hidden shadow-sm">
                {entriesPending ? (
                  <div className="min-w-full min-h-[220px] flex flex-col items-center justify-center gap-3 bg-white py-12">
                    <div className="h-8 w-8 rounded-full border-2 border-gray-200 border-t-blue-600 animate-spin" />
                    <p className="text-sm text-gray-600">
                      Loading time entries…
                    </p>
                  </div>
                ) : (
                  <>
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Duration
                          </th>
                          <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Amount
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                            Description
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {worklog.timeEntries.map((entry) => {
                          const entryAmount = Math.round(
                            (worklog.hourlyRateCents * entry.durationMinutes) /
                              60,
                          );
                          return (
                            <tr
                              key={entry.id}
                              className="hover:bg-gray-50 transition-colors"
                            >
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <Calendar className="w-4 h-4 text-gray-400" />
                                  <span className="text-sm font-medium text-gray-900">
                                    {new Date(
                                      entry.startedAt,
                                    ).toLocaleDateString("en-US", {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    })}
                                  </span>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right">
                                <div className="text-sm font-medium text-gray-900">
                                  {formatMinutes(entry.durationMinutes)}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {(entry.durationMinutes / 60).toFixed(2)}h
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right">
                                <span className="text-sm font-semibold text-gray-900">
                                  {formatCurrency(entryAmount)}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-700">
                                {entry.description || (
                                  <span className="text-gray-400 italic">
                                    No description provided
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot className="bg-gray-50 border-t-2 border-gray-300">
                        <tr>
                          <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                            Total
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="text-sm font-bold text-gray-900">
                              {formatMinutes(worklog.totalMinutes)}
                            </div>
                            <div className="text-xs text-gray-600">
                              {totalHours}h
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <span className="text-base font-bold text-blue-600">
                              {formatCurrency(worklog.totalAmountCents)}
                            </span>
                          </td>
                          <td className="px-6 py-4"></td>
                        </tr>
                      </tfoot>
                    </table>
                    {worklog.timeEntries.length === 0 && (
                      <div className="text-center py-12 text-gray-500">
                        <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="font-medium">No time entries found</p>
                        <p className="text-sm text-gray-400 mt-1">
                          This worklog has no recorded time entries
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="px-8 py-5 border-t border-gray-200 bg-gray-50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium shadow-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
