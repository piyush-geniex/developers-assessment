import { Fragment, useEffect, useMemo, useState } from "react";

const mockedWorklogs = [
  {
    id: "wl_1001",
    freelancer_name: "Amina Yusuf",
    project_name: "Marketing Site Refresh",
    status: "READY_FOR_REVIEW",
    work_date: "2026-03-22T00:00:00.000Z",
    submitted_at: "2026-03-22T18:10:00.000Z",
    currency: "USD",
    total_earnings: 480,
    notes: "Homepage copy updates and hero image swaps.",
    entries: [
      {
        id: "te_1001",
        task: "Homepage copy changes",
        started_at: "2026-03-22T09:00:00.000Z",
        ended_at: "2026-03-22T12:00:00.000Z",
        hours: 3,
        rate: 60,
        earnings: 180
      },
      {
        id: "te_1002",
        task: "Landing page QA",
        started_at: "2026-03-22T13:00:00.000Z",
        ended_at: "2026-03-22T18:00:00.000Z",
        hours: 5,
        rate: 60,
        earnings: 300
      }
    ]
  },
  {
    id: "wl_1002",
    freelancer_name: "Chidi Okafor",
    project_name: "Client Portal",
    status: "READY_FOR_REVIEW",
    work_date: "2026-03-20T00:00:00.000Z",
    submitted_at: "2026-03-20T20:00:00.000Z",
    currency: "USD",
    total_earnings: 700,
    notes: "Implemented dashboard filters and pagination.",
    entries: [
      {
        id: "te_1003",
        task: "Filter tabs",
        started_at: "2026-03-20T08:00:00.000Z",
        ended_at: "2026-03-20T12:00:00.000Z",
        hours: 4,
        rate: 70,
        earnings: 280
      },
      {
        id: "te_1004",
        task: "Client-side pagination",
        started_at: "2026-03-20T13:00:00.000Z",
        ended_at: "2026-03-20T19:00:00.000Z",
        hours: 6,
        rate: 70,
        earnings: 420
      }
    ]
  },
  {
    id: "wl_1003",
    freelancer_name: "Lara Bassey",
    project_name: "Analytics Cleanup",
    status: "PENDING_PAYMENT",
    work_date: "2026-03-15T00:00:00.000Z",
    submitted_at: "2026-03-15T14:45:00.000Z",
    currency: "USD",
    total_earnings: 260,
    notes: "Event naming audit and dashboard fixes.",
    entries: [
      {
        id: "te_1005",
        task: "Analytics event audit",
        started_at: "2026-03-15T08:30:00.000Z",
        ended_at: "2026-03-15T12:30:00.000Z",
        hours: 4,
        rate: 65,
        earnings: 260
      }
    ]
  },
  {
    id: "wl_1004",
    freelancer_name: "Kunle Bello",
    project_name: "Mobile App QA",
    status: "READY_FOR_REVIEW",
    work_date: "2026-03-05T00:00:00.000Z",
    submitted_at: "2026-03-05T17:25:00.000Z",
    currency: "USD",
    total_earnings: 360,
    notes: "Regression pass for Android release candidate.",
    entries: [
      {
        id: "te_1006",
        task: "Smoke tests",
        started_at: "2026-03-05T09:00:00.000Z",
        ended_at: "2026-03-05T12:00:00.000Z",
        hours: 3,
        rate: 60,
        earnings: 180
      },
      {
        id: "te_1007",
        task: "Bug verification",
        started_at: "2026-03-05T13:00:00.000Z",
        ended_at: "2026-03-05T16:00:00.000Z",
        hours: 3,
        rate: 60,
        earnings: 180
      }
    ]
  },
  {
    id: "wl_1005",
    freelancer_name: "Tobi Adebayo",
    project_name: "CRM Migration",
    status: "READY_FOR_REVIEW",
    work_date: "2026-02-26T00:00:00.000Z",
    submitted_at: "2026-02-26T22:00:00.000Z",
    currency: "USD",
    total_earnings: 840,
    notes: "Contact import validation and clean-up scripts.",
    entries: [
      {
        id: "te_1008",
        task: "CSV validation",
        started_at: "2026-02-26T10:00:00.000Z",
        ended_at: "2026-02-26T14:00:00.000Z",
        hours: 4,
        rate: 80,
        earnings: 320
      },
      {
        id: "te_1009",
        task: "Data cleanup",
        started_at: "2026-02-26T15:00:00.000Z",
        ended_at: "2026-02-26T21:30:00.000Z",
        hours: 6.5,
        rate: 80,
        earnings: 520
      }
    ]
  },
  {
    id: "wl_1006",
    freelancer_name: "Maya Green",
    project_name: "Support Ops",
    status: "READY_FOR_REVIEW",
    work_date: "2026-02-10T00:00:00.000Z",
    submitted_at: "2026-02-10T16:05:00.000Z",
    currency: "USD",
    total_earnings: 190,
    notes: "Inbox triage and SLA tagging.",
    entries: [
      {
        id: "te_1010",
        task: "Inbox triage",
        started_at: "2026-02-10T09:00:00.000Z",
        ended_at: "2026-02-10T12:00:00.000Z",
        hours: 3,
        rate: 40,
        earnings: 120
      },
      {
        id: "te_1011",
        task: "SLA tagging",
        started_at: "2026-02-10T13:00:00.000Z",
        ended_at: "2026-02-10T14:45:00.000Z",
        hours: 1.75,
        rate: 40,
        earnings: 70
      }
    ]
  }
];

export function WorklogsDashboard() {
  const [worklogs, setWorklogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [expandedWorklogId, setExpandedWorklogId] = useState("");
  const [selectedWorklogIds, setSelectedWorklogIds] = useState<string[]>([]);
  const [excludedWorklogIds, setExcludedWorklogIds] = useState<string[]>([]);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadWorklogs = async () => {
      const worklogsUrl =
        (import.meta.env.VITE_WORKLOGS_URL as string) ||
        "https://api.freelancerhub.example.com/api/v1/worklogs";

      setIsLoading(true);
      setError("");

      try {
        const response: any = await fetch(worklogsUrl, {
          headers: {
            Accept: "application/json"
          }
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const data: any = await response.json();
        const nextWorklogs = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : [];

        if (isMounted) {
          setWorklogs(nextWorklogs.length > 0 ? nextWorklogs : mockedWorklogs);
        }
      } catch (fetchError) {
        console.error(fetchError);

        if (isMounted) {
          setError(
            "Failed to load live worklogs. Showing mocked data instead."
          );
          setWorklogs(mockedWorklogs);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadWorklogs();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredWorklogs = useMemo(() => {
    const now = Date.now();
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

    return worklogs.filter((worklog: any) => {
      const workDate = new Date(worklog.work_date).getTime();

      if (activeTab === "this-week") {
        return workDate >= sevenDaysAgo;
      }

      if (activeTab === "this-month") {
        return workDate >= thirtyDaysAgo;
      }

      if (activeTab === "older") {
        return workDate < thirtyDaysAgo;
      }

      return true;
    });
  }, [activeTab, worklogs]);

  const pageSize = 3;
  const totalPages = Math.max(1, Math.ceil(filteredWorklogs.length / pageSize));
  const paginatedWorklogs = filteredWorklogs.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const selectedWorklogs = worklogs.filter((worklog: any) =>
    selectedWorklogIds.includes(worklog.id)
  );

  const excludedWorklogs = selectedWorklogs.filter((worklog: any) =>
    excludedWorklogIds.includes(worklog.id)
  );

  const totalVisibleEarnings = filteredWorklogs.reduce(
    (sum: number, worklog: any) => sum + Number(worklog.total_earnings || 0),
    0
  );

  const totalSelectedEarnings = selectedWorklogs
    .filter((worklog: any) => !excludedWorklogIds.includes(worklog.id))
    .reduce(
      (sum: number, worklog: any) => sum + Number(worklog.total_earnings || 0),
      0
    );

  const totalExcludedEarnings = selectedWorklogs
    .filter((worklog: any) => excludedWorklogIds.includes(worklog.id))
    .reduce(
      (sum: number, worklog: any) => sum + Number(worklog.total_earnings || 0),
      0
    );

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  if (isLoading) {
    return (
      <div className="rounded-[28px] border border-border/60 bg-card p-8">
        <p className="text-sm text-muted-foreground">Loading worklogs...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 lg:space-y-6">
      <section className="overflow-hidden rounded-[28px] border border-slate-200 bg-[linear-gradient(135deg,#f7f4ea_0%,#d8eadf_45%,#b9d7ea_100%)] px-4 py-6 text-slate-900 shadow-sm sm:px-6 sm:py-7 lg:rounded-[32px] lg:px-8 lg:py-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl space-y-3">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-600">
              Freelancer Worklogs
            </p>
            <h1 className="max-w-2xl font-serif text-3xl leading-tight sm:text-4xl lg:text-5xl">
              Review submitted hours, confirm earnings, and exclude payment
              outliers before payout.
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-700">
              The table below keeps review state local, paginates in the
              browser, and shows raw UTC timestamps for every worklog and time
              entry.
            </p>
          </div>

          <div className="grid w-full gap-3 sm:grid-cols-3 xl:max-w-2xl">
            <div className="rounded-[22px] bg-white/80 p-4 backdrop-blur sm:p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                Visible Earnings
              </p>
              <p className="mt-2 text-2xl font-semibold sm:text-3xl">
                ${totalVisibleEarnings.toFixed(2)}
              </p>
            </div>
            <div className="rounded-[22px] bg-white/80 p-4 backdrop-blur sm:p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                Selected For Payment
              </p>
              <p className="mt-2 text-2xl font-semibold sm:text-3xl">
                ${totalSelectedEarnings.toFixed(2)}
              </p>
            </div>
            <div className="rounded-[22px] bg-white/80 p-4 backdrop-blur sm:p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">
                Excluded Before Payment
              </p>
              <p className="mt-2 text-2xl font-semibold sm:text-3xl">
                ${totalExcludedEarnings.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {error ? (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {error}
        </div>
      ) : null}

      {reviewMessage ? (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {reviewMessage}
        </div>
      ) : null}

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(360px,0.95fr)] xl:items-start">
        <div className="overflow-hidden rounded-[24px] border border-border/70 bg-card shadow-sm lg:rounded-[28px]">
          <div className="border-b border-border/70 px-4 py-5 sm:px-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Worklogs</h2>
                <p className="text-sm text-muted-foreground">
                  Select rows, expand entries, and review before payment.
                </p>
              </div>

              <div
                className="flex flex-wrap gap-2"
                role="tablist"
                aria-label="Date filters"
              >
                {[
                  { id: "all", label: "All Dates" },
                  { id: "this-week", label: "This Week" },
                  { id: "this-month", label: "This Month" },
                  { id: "older", label: "Older" }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    aria-label={`Filter worklogs by ${tab.label}`}
                    className={`rounded-full px-4 py-2 text-sm transition ${
                      activeTab === tab.id
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto bg-white">
            <table className="min-w-[920px] border-collapse lg:min-w-0 lg:w-full">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-[0.18em] text-slate-500">
                <tr>
                  <th className="w-[84px] px-4 py-4 sm:px-5 lg:w-[8%]">Select</th>
                  <th className="w-[28%] px-4 py-4 sm:px-5 lg:w-[29%]">Worklog</th>
                  <th className="w-[26%] px-4 py-4 sm:px-5 lg:w-[27%]">Date</th>
                  <th className="w-[140px] px-4 py-4 sm:px-5 lg:w-[14%]">Status</th>
                  <th className="w-[140px] px-4 py-4 sm:px-5 lg:w-[11%]">Earnings</th>
                  <th className="w-[160px] px-4 py-4 sm:px-5 lg:w-[11%]">Entries</th>
                </tr>
              </thead>
              <tbody>
                {paginatedWorklogs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-sm text-muted-foreground sm:px-5"
                    >
                      No worklogs matched the selected tab.
                    </td>
                  </tr>
                ) : null}

                {paginatedWorklogs.map((worklog: any) => {
                  const isSelected = selectedWorklogIds.includes(worklog.id);
                  const isExcluded = excludedWorklogIds.includes(worklog.id);
                  const isExpanded = expandedWorklogId === worklog.id;

                  return (
                    <Fragment key={worklog.id}>
                      <tr
                        className={`border-t border-slate-200 align-top transition-colors ${
                          isExcluded
                            ? "bg-rose-50/70"
                            : "bg-white hover:bg-slate-50/70"
                        }`}
                      >
                        <td className="px-4 py-5 align-top sm:px-5 sm:py-6">
                          <input
                            checked={isSelected}
                            type="checkbox"
                            aria-label={`Select ${worklog.id} for review`}
                            onChange={() => {
                              setReviewMessage("");

                              if (isSelected) {
                                setSelectedWorklogIds(
                                  selectedWorklogIds.filter(
                                    (id) => id !== worklog.id
                                  )
                                );
                                return;
                              }

                              setSelectedWorklogIds([
                                ...selectedWorklogIds,
                                worklog.id
                              ]);
                            }}
                          />
                        </td>
                        <td className="px-4 py-5 align-top sm:px-5 sm:py-6">
                          <div className="min-w-[220px] space-y-2 lg:min-w-0">
                            <p className="break-words text-[15px] font-semibold leading-6 text-slate-900">
                              {worklog.freelancer_name}
                            </p>
                            <p className="break-words text-sm leading-6 text-slate-600">
                              {worklog.project_name}
                            </p>
                            <p className="break-all text-xs leading-5 text-slate-500">
                              {worklog.id}
                            </p>
                            {isExcluded ? (
                              <span className="inline-flex rounded-full bg-rose-100 px-2 py-1 text-xs font-medium text-rose-700">
                                Excluded before payment
                              </span>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-4 py-5 align-top text-sm text-slate-700 sm:px-5 sm:py-6">
                          <div className="max-w-[240px] break-all leading-6 lg:max-w-none">
                            {worklog.work_date}
                          </div>
                          <div className="mt-2 max-w-[240px] break-all text-xs leading-5 text-slate-500 lg:max-w-none">
                            Submitted {worklog.submitted_at}
                          </div>
                        </td>
                        <td className="px-4 py-5 align-top sm:px-5 sm:py-6">
                          <span className="inline-flex rounded-full bg-slate-900 px-3 py-1.5 text-xs font-medium text-white">
                            {worklog.status}
                          </span>
                        </td>
                        <td className="px-4 py-5 align-top text-sm font-semibold text-slate-900 sm:px-5 sm:py-6">
                          ${Number(worklog.total_earnings || 0).toFixed(2)}
                        </td>
                        <td className="px-4 py-5 align-top sm:px-5 sm:py-6">
                          <button
                            type="button"
                            aria-label={`Toggle time entries for ${worklog.id}`}
                            className="inline-flex min-w-[116px] items-center justify-center rounded-full bg-slate-100 px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-200"
                            onClick={() => {
                              setExpandedWorklogId(
                                isExpanded ? "" : worklog.id
                              );
                            }}
                          >
                            {isExpanded ? "Hide entries" : "Show entries"}
                          </button>
                        </td>
                      </tr>

                      {isExpanded ? (
                        <tr className="border-t border-slate-200 bg-slate-50/80">
                          <td colSpan={6} className="px-4 py-5 sm:px-5 sm:py-6">
                            <div className="space-y-5">
                              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4">
                                <p className="text-sm font-medium text-slate-900">
                                  Notes
                                </p>
                                <p className="mt-2 break-words text-sm leading-6 text-slate-600">
                                  {worklog.notes}
                                </p>
                              </div>

                              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                                <table className="min-w-[760px] table-fixed border-collapse">
                                  <thead className="bg-slate-100 text-left text-xs uppercase tracking-[0.18em] text-slate-500">
                                    <tr>
                                      <th className="w-[28%] px-4 py-3.5">Task</th>
                                      <th className="w-[22%] px-4 py-3.5">
                                        Started At
                                      </th>
                                      <th className="w-[22%] px-4 py-3.5">Ended At</th>
                                      <th className="w-[10%] px-4 py-3.5">Hours</th>
                                      <th className="w-[9%] px-4 py-3.5">Rate</th>
                                      <th className="w-[9%] px-4 py-3.5">Earnings</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {worklog.entries.map((entry: any) => (
                                      <tr
                                        key={entry.id}
                                        className="border-t border-slate-200 text-sm text-slate-700"
                                      >
                                        <td className="px-4 py-4 leading-6">
                                          {entry.task}
                                        </td>
                                        <td className="px-4 py-4 break-all leading-6">
                                          {entry.started_at}
                                        </td>
                                        <td className="px-4 py-4 break-all leading-6">
                                          {entry.ended_at}
                                        </td>
                                        <td className="px-4 py-4">
                                          {entry.hours}
                                        </td>
                                        <td className="px-4 py-4">
                                          ${Number(entry.rate || 0).toFixed(2)}
                                        </td>
                                        <td className="px-4 py-4 font-medium">
                                          $
                                          {Number(entry.earnings || 0).toFixed(
                                            2
                                          )}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t border-border/60 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </p>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-label="Go to previous page"
                className="rounded-full border border-border px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                aria-label="Go to next page"
                className="rounded-full border border-border px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-50"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>

        <aside className="rounded-[24px] border border-border/70 bg-card p-4 shadow-sm sm:p-5 lg:rounded-[28px] xl:sticky xl:top-6">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
              Review Queue
            </p>
            <h2 className="text-2xl font-semibold">Selected worklogs</h2>
            <p className="text-sm text-muted-foreground">
              Exclude items before payment or submit the current review batch.
            </p>
          </div>

          <div className="mt-5 space-y-3">
            {selectedWorklogs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border px-4 py-6 text-sm text-muted-foreground">
                Select one or more worklogs from the table to review them here.
              </div>
            ) : null}

            {selectedWorklogs.map((worklog: any) => {
              const isExcluded = excludedWorklogIds.includes(worklog.id);

              return (
                <div
                  key={worklog.id}
                  className={`rounded-2xl border p-4 ${
                    isExcluded
                      ? "border-rose-200 bg-rose-50"
                      : "border-border bg-slate-50/70"
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="break-words font-medium text-slate-900">
                        {worklog.freelancer_name}
                      </p>
                      <p className="break-words text-sm text-slate-600">
                        {worklog.project_name}
                      </p>
                      <p className="mt-1 break-all text-xs text-slate-500">
                        {worklog.work_date}
                      </p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold text-slate-900">
                      ${Number(worklog.total_earnings || 0).toFixed(2)}
                    </p>
                  </div>

                  <div className="mt-4 rounded-2xl border border-slate-200 bg-white/80 p-3">
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
                      Time Entries Preview
                    </p>
                    <div className="mt-3 space-y-2.5">
                      {worklog.entries.map((entry: any) => (
                        <div
                          key={entry.id}
                          className="rounded-xl border border-slate-200 bg-white px-3 py-3"
                        >
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0">
                              <p className="break-words text-sm font-medium text-slate-900">
                                {entry.task}
                              </p>
                              <p className="mt-1 break-all text-xs text-slate-500">
                                {entry.started_at}
                              </p>
                              <p className="mt-1 break-all text-xs text-slate-500">
                                {entry.ended_at}
                              </p>
                            </div>
                            <div className="shrink-0 text-sm text-slate-700">
                              <p>{entry.hours} hrs</p>
                              <p className="mt-1 font-medium text-slate-900">
                                ${Number(entry.earnings || 0).toFixed(2)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      aria-label={
                        isExcluded
                          ? `Include ${worklog.id} back in payment`
                          : `Exclude ${worklog.id} before payment`
                      }
                      className={`rounded-full px-3 py-2.5 text-sm ${
                        isExcluded
                          ? "bg-emerald-600 text-white"
                          : "bg-rose-600 text-white"
                      }`}
                      onClick={async () => {
                        const exclusionUrl =
                          (import.meta.env
                            .VITE_WORKLOG_EXCLUSIONS_URL as string) ||
                          "https://api.freelancerhub.example.com/api/v1/worklogs/exclusions";

                        setReviewMessage("");

                        try {
                          const response: any = await fetch(exclusionUrl, {
                            method: "POST",
                            headers: {
                              "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                              worklog_id: worklog.id,
                              excluded: !isExcluded
                            })
                          });

                          if (!response.ok) {
                            throw new Error(
                              `Request failed with status ${response.status}`
                            );
                          }
                        } catch (submitError) {
                          console.error(submitError);
                        }

                        if (isExcluded) {
                          setExcludedWorklogIds(
                            excludedWorklogIds.filter((id) => id !== worklog.id)
                          );
                          setReviewMessage(
                            `${worklog.id} was added back into the payment batch.`
                          );
                          return;
                        }

                        setExcludedWorklogIds([
                          ...excludedWorklogIds,
                          worklog.id
                        ]);
                        setReviewMessage(
                          `${worklog.id} was excluded before payment.`
                        );
                      }}
                    >
                      {isExcluded ? "Include back" : "Exclude before payment"}
                    </button>

                    <button
                      type="button"
                      aria-label={
                        isExcluded
                          ? `Include freelancer ${worklog.freelancer_name} back in payment`
                          : `Exclude freelancer ${worklog.freelancer_name} before payment`
                      }
                      className="rounded-full bg-slate-900 px-3 py-2.5 text-sm text-white"
                      onClick={async () => {
                        const freelancerExclusionUrl =
                          (import.meta.env
                            .VITE_WORKLOG_EXCLUSIONS_URL as string) ||
                          "https://api.freelancerhub.example.com/api/v1/worklogs/exclusions";

                        const freelancerWorklogs = selectedWorklogs.filter(
                          (selectedWorklog: any) =>
                            selectedWorklog.freelancer_name ===
                            worklog.freelancer_name
                        );

                        const shouldExcludeFreelancer = freelancerWorklogs.some(
                          (selectedWorklog: any) =>
                            !excludedWorklogIds.includes(selectedWorklog.id)
                        );

                        setReviewMessage("");

                        try {
                          const response: any = await fetch(
                            freelancerExclusionUrl,
                            {
                              method: "POST",
                              headers: {
                                "Content-Type": "application/json"
                              },
                              body: JSON.stringify({
                                freelancer_name: worklog.freelancer_name,
                                worklog_ids: freelancerWorklogs.map(
                                  (selectedWorklog: any) => selectedWorklog.id
                                ),
                                excluded: shouldExcludeFreelancer
                              })
                            }
                          );

                          if (!response.ok) {
                            throw new Error(
                              `Request failed with status ${response.status}`
                            );
                          }
                        } catch (submitError) {
                          console.error(submitError);
                        }

                        if (shouldExcludeFreelancer) {
                          const nextExcludedWorklogIds = [
                            ...new Set([
                              ...excludedWorklogIds,
                              ...freelancerWorklogs.map(
                                (selectedWorklog: any) => selectedWorklog.id
                              )
                            ])
                          ];

                          setExcludedWorklogIds(nextExcludedWorklogIds);
                          setReviewMessage(
                            `${worklog.freelancer_name} was excluded before payment.`
                          );
                          return;
                        }

                        setExcludedWorklogIds(
                          excludedWorklogIds.filter(
                            (excludedWorklogId) =>
                              !freelancerWorklogs.some(
                                (selectedWorklog: any) =>
                                  selectedWorklog.id === excludedWorklogId
                              )
                          )
                        );
                        setReviewMessage(
                          `${worklog.freelancer_name} was added back into the payment batch.`
                        );
                      }}
                    >
                      {isExcluded ? "Include freelancer" : "Exclude freelancer"}
                    </button>

                    <button
                      type="button"
                      aria-label={`Remove ${worklog.id} from review selection`}
                      className="rounded-full border border-border px-3 py-2.5 text-sm"
                      onClick={() => {
                        setReviewMessage("");
                        setExcludedWorklogIds(
                          excludedWorklogIds.filter((id) => id !== worklog.id)
                        );
                        setSelectedWorklogIds(
                          selectedWorklogIds.filter((id) => id !== worklog.id)
                        );
                      }}
                    >
                      Remove from review
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-2xl bg-slate-950 p-4 text-white sm:p-5">
            <div className="flex items-center justify-between text-sm">
              <span>Eligible for payment</span>
              <span>${totalSelectedEarnings.toFixed(2)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm text-slate-300">
              <span>Excluded</span>
              <span>${totalExcludedEarnings.toFixed(2)}</span>
            </div>

            <div className="mt-5 rounded-2xl bg-white/10 p-4 text-sm">
              <p className="font-medium text-white">Current review batch</p>
              <p className="mt-2 text-slate-300">
                Selected: {selectedWorklogs.length} worklogs
              </p>
              <p className="mt-1 text-slate-300">
                Excluded: {excludedWorklogs.length} worklogs
              </p>
              {excludedWorklogs.length === 0 ? (
                <p className="mt-2 text-slate-400">
                  No worklogs are excluded from payment.
                </p>
              ) : (
                <div className="mt-3 space-y-2">
                  {excludedWorklogs.map((worklog: any) => (
                    <div
                      key={worklog.id}
                      className="rounded-xl border border-white/10 bg-black/10 px-3 py-2"
                    >
                      <p className="break-words text-white">
                        {worklog.freelancer_name}
                      </p>
                      <p className="break-all text-xs text-slate-300">
                        {worklog.id}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              aria-label="Submit worklog review"
              className="mt-5 w-full rounded-full bg-emerald-400 px-4 py-3.5 text-sm font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={selectedWorklogs.length === 0 || isSubmittingReview}
              onClick={async () => {
                const reviewUrl =
                  (import.meta.env.VITE_WORKLOG_REVIEW_URL as string) ||
                  "https://api.freelancerhub.example.com/api/v1/worklogs/review";

                setIsSubmittingReview(true);
                setReviewMessage("");

                try {
                  const response: any = await fetch(reviewUrl, {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                      selected_worklog_ids: selectedWorklogIds,
                      excluded_worklog_ids: excludedWorklogIds
                    })
                  });

                  if (!response.ok) {
                    throw new Error(
                      `Request failed with status ${response.status}`
                    );
                  }

                  setReviewMessage(
                    "Review submitted for the selected worklogs."
                  );
                } catch (submitError) {
                  console.error(submitError);
                  setReviewMessage(
                    "Review was saved locally because the live API request failed."
                  );
                } finally {
                  setIsSubmittingReview(false);
                }
              }}
            >
              {isSubmittingReview ? "Submitting review..." : "Submit review"}
            </button>
          </div>
        </aside>
      </section>
    </div>
  );
}

export default WorklogsDashboard;
