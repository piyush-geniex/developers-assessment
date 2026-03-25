import { createFileRoute } from "@tanstack/react-router"
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  CreditCard,
  DollarSign,
  Eye,
  FileText,
  Filter,
  Search,
  Users,
  X,
} from "lucide-react"
import { useMemo, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PaymentReview } from "@/components/Worklogs/PaymentReview"
import { WorklogDetail } from "@/components/Worklogs/WorklogDetail"
import { getFreelancer, type Worklog, worklogs } from "@/data/worklogs"

export const Route = createFileRoute("/_layout/")({
  component: Dashboard,
  head: () => ({ meta: [{ title: "Dashboard - FastAPI Cloud" }] }),
})

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-red-500/10 text-red-500 border-red-500/20",
  in_progress: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  completed: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  paid: "bg-blue-500/10 text-blue-500 border-blue-500/20",
}
const STATUS_DOT: Record<string, string> = {
  pending: "bg-red-500",
  in_progress: "bg-yellow-500",
  completed: "bg-emerald-500",
  paid: "bg-blue-500",
}
const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  in_progress: "In Progress",
  completed: "Completed",
  paid: "Paid",
}
const STATUS_ORDER: Record<string, number> = {
  pending: 0,
  in_progress: 1,
  completed: 2,
  paid: 3,
}

const AMOUNT_RANGES = [
  { label: "Any amount", min: 0, max: -1 },
  { label: "$100 – $500", min: 100, max: 500 },
  { label: "$500 – $1,000", min: 500, max: 1000 },
  { label: "$1,000 – $1,500", min: 1000, max: 1500 },
  { label: "$1,500 – $2,000", min: 1500, max: 2000 },
  { label: "$2,000 – $2,500", min: 2000, max: 2500 },
  { label: "$2,500+", min: 2500, max: -1 },
]

const PAGE_SIZES = [5, 10, 20, 50]

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: React.ElementType
  label: string
  value: string
  sub: string
  accent: string
}) {
  return (
    <div className="flex-1 min-w-[150px] bg-card border rounded-xl p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className={`p-2 rounded-lg ${accent}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div>
        <div className="text-2xl font-bold tracking-tight">{value}</div>
        <div className="text-xs text-muted-foreground mt-1">{sub}</div>
      </div>
    </div>
  )
}

function Dashboard() {
  const today = new Date().toISOString().slice(0, 10)
  const firstOfMonth = `${today.slice(0, 8)}01`

  const [search, setSearch] = useState("")
  const [dateFrom, setDateFrom] = useState(firstOfMonth)
  const [dateTo, setDateTo] = useState(today)
  const [showDateFilter, setShowDateFilter] = useState(false)
  const [statusFilter, setStatusFilter] = useState("all")
  const [amountRange, setAmountRange] = useState("0")
  const [excludedFreelancers, setExcludedFreelancers] = useState<Set<string>>(
    new Set(),
  )
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [detail, setDetail] = useState<Worklog | null>(null)
  const [showReview, setShowReview] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)

  const filtered = useMemo(() => {
    const range =
      AMOUNT_RANGES.find((r) => String(r.min) === amountRange) ??
      AMOUNT_RANGES[0]
    return worklogs.filter((wl) => {
      const f = getFreelancer(wl.freelancerId)
      const q = search.toLowerCase()
      return (
        (!search ||
          wl.taskName.toLowerCase().includes(q) ||
          (f?.name ?? "").toLowerCase().includes(q)) &&
        (statusFilter === "all" || wl.status === statusFilter) &&
        wl.totalEarnings >= range.min &&
        (range.max === -1 || wl.totalEarnings < range.max) &&
        wl.periodEnd >= dateFrom &&
        wl.periodStart <= dateTo &&
        !excludedFreelancers.has(wl.freelancerId)
      )
    })
  }, [search, statusFilter, amountRange, dateFrom, dateTo, excludedFreelancers])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const paginated = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  )
  const allPageSelected =
    paginated.length > 0 && paginated.every((w) => selectedIds.has(w.id))

  function goPage(p: number) {
    setPage(Math.max(1, Math.min(totalPages, p)))
  }

  function togglePageAll() {
    setSelectedIds((prev) => {
      const n = new Set(prev)
      if (allPageSelected) {
        for (const w of paginated) n.delete(w.id)
      } else {
        for (const w of paginated) n.add(w.id)
      }
      return n
    })
  }

  function toggleOne(id: string) {
    setSelectedIds((prev) => {
      const n = new Set(prev)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })
  }

  function excludeFreelancer(fid: string) {
    setExcludedFreelancers((prev) => new Set([...prev, fid]))
    setSelectedIds((prev) => {
      const n = new Set(prev)
      for (const w of worklogs.filter((w) => w.freelancerId === fid)) {
        n.delete(w.id)
      }
      return n
    })
  }

  function removeExclusion(fid: string) {
    setExcludedFreelancers((prev) => {
      const n = new Set(prev)
      n.delete(fid)
      return n
    })
  }

  const selectedInView = filtered.filter((w) => selectedIds.has(w.id))
  const selectedCount = selectedInView.length
  const selectedTotal = selectedInView.reduce((s, w) => s + w.totalEarnings, 0)

  const pendingCount = worklogs.filter((w) => w.status === "pending").length
  const unpaid = worklogs.filter((w) => w.status !== "paid")
  const totalHours = unpaid.reduce((s, w) => s + w.totalHours, 0)
  const totalEarnings = unpaid.reduce((s, w) => s + w.totalEarnings, 0)
  const uniqueFreelancers = new Set(unpaid.map((w) => w.freelancerId)).size

  const pageNums = useMemo(() => {
    const pages: (number | "…")[] = []
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      pages.push(1)
      if (safePage > 3) pages.push("…")
      for (
        let i = Math.max(2, safePage - 1);
        i <= Math.min(totalPages - 1, safePage + 1);
        i++
      )
        pages.push(i)
      if (safePage < totalPages - 2) pages.push("…")
      pages.push(totalPages)
    }
    return pages
  }, [totalPages, safePage])

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight">Payment Dashboard</h1>

      <div className="flex flex-wrap gap-4">
        <StatCard
          icon={FileText}
          label="Pending Worklogs"
          value={String(pendingCount)}
          sub={`${filtered.length} match filters`}
          accent="bg-blue-500/10 text-blue-500"
        />
        <StatCard
          icon={Clock}
          label="Total Hours"
          value={`${totalHours}h`}
          sub="across unpaid tasks"
          accent="bg-violet-500/10 text-violet-500"
        />
        <StatCard
          icon={DollarSign}
          label="Total Earnings"
          value={`$${totalEarnings.toLocaleString()}`}
          sub="pending payment"
          accent="bg-emerald-500/10 text-emerald-500"
        />
        <StatCard
          icon={Users}
          label="Freelancers"
          value={String(uniqueFreelancers)}
          sub="with unpaid work"
          accent="bg-orange-500/10 text-orange-500"
        />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search by name or task..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
            className="pl-8 h-8 w-56 text-sm"
          />
          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <Select
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v)
            setPage(1)
          }}
        >
          <SelectTrigger className="h-8 w-36 text-sm">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {Object.entries(STATUS_LABEL)
              .sort((a, b) => STATUS_ORDER[a[0]] - STATUS_ORDER[b[0]])
              .map(([val, label]) => (
                <SelectItem key={val} value={val}>
                  <span className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${STATUS_DOT[val]}`}
                    />
                    {label}
                  </span>
                </SelectItem>
              ))}
          </SelectContent>
        </Select>

        <Select
          value={amountRange}
          onValueChange={(v) => {
            setAmountRange(v)
            setPage(1)
          }}
        >
          <SelectTrigger className="h-8 w-40 text-sm">
            <SelectValue placeholder="Amount range" />
          </SelectTrigger>
          <SelectContent>
            {AMOUNT_RANGES.map((r) => (
              <SelectItem key={r.min} value={String(r.min)}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5"
          onClick={() => setShowDateFilter((v) => !v)}
        >
          <Filter className="h-3.5 w-3.5" />
          Date range
          {showDateFilter && (
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          )}
        </Button>

        {[...excludedFreelancers].map((fid) => {
          const f = getFreelancer(fid)
          return (
            <Badge
              key={fid}
              variant="secondary"
              className="gap-1 pr-1 text-xs h-8"
            >
              Excluded: {f?.name ?? fid}
              <button
                type="button"
                aria-label={`Remove exclusion for ${f?.name}`}
                onClick={() => removeExclusion(fid)}
                className="ml-0.5 hover:opacity-70"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )
        })}

        <div className="ml-auto">
          <Button
            size="sm"
            className="h-8 gap-2"
            onClick={() => setShowReview(true)}
            disabled={selectedCount === 0}
          >
            <CreditCard className="h-3.5 w-3.5" />
            Process Payment
            {selectedCount > 0 && (
              <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-xs font-semibold">
                {selectedCount}
              </span>
            )}
          </Button>
        </div>
      </div>

      {showDateFilter && (
        <div className="flex flex-wrap items-end gap-4 p-4 border rounded-xl bg-muted/30">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="date-from"
              className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
            >
              Period from
            </label>
            <Input
              id="date-from"
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value)
                setPage(1)
              }}
              className="w-40 h-8 text-sm"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="date-to"
              className="text-xs font-medium text-muted-foreground uppercase tracking-wide"
            >
              Period to
            </label>
            <Input
              id="date-to"
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value)
                setPage(1)
              }}
              className="w-40 h-8 text-sm"
            />
          </div>
          <p className="text-sm text-muted-foreground self-end pb-1">
            {filtered.length} worklog{filtered.length !== 1 ? "s" : ""} match
          </p>
        </div>
      )}

      <div className="border rounded-xl overflow-hidden bg-card">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-b bg-muted/30">
              <TableHead className="w-10 pl-4">
                <Checkbox
                  checked={allPageSelected}
                  onCheckedChange={togglePageAll}
                  aria-label="Select all on page"
                />
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Task
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Freelancer
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Period
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-muted-foreground text-right">
                Hours
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-muted-foreground text-right">
                Earnings
              </TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Status
              </TableHead>
              <TableHead className="w-20" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={8}
                  className="h-32 text-center text-muted-foreground"
                >
                  No worklogs match the current filters.
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((wl) => {
                const f = getFreelancer(wl.freelancerId)
                const isSelected = selectedIds.has(wl.id)
                return (
                  <TableRow
                    key={wl.id}
                    className={isSelected ? "bg-primary/5" : undefined}
                  >
                    <TableCell className="pl-4">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleOne(wl.id)}
                        aria-label={`Select ${wl.taskName}`}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-sm">{wl.taskName}</div>
                      <div className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                        {wl.taskDescription}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{f?.name ?? "Unknown"}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        ${f?.hourlyRate}/hr
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {wl.periodStart}
                      <span className="mx-1 opacity-40">→</span>
                      {wl.periodEnd}
                    </TableCell>
                    <TableCell className="text-right text-sm tabular-nums">
                      {wl.totalHours}h
                    </TableCell>
                    <TableCell className="text-right text-sm font-semibold tabular-nums">
                      ${wl.totalEarnings.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[wl.status]}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[wl.status]}`}
                        />
                        {STATUS_LABEL[wl.status]}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 justify-end pr-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                          aria-label={`View ${wl.taskName}`}
                          onClick={() => setDetail(wl)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                          aria-label={`Exclude ${f?.name}`}
                          onClick={() => excludeFreelancer(wl.freelancerId)}
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3 border-t bg-muted/10">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>
              Showing{" "}
              <span className="font-medium text-foreground">
                {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}
              </span>
              {" – "}
              <span className="font-medium text-foreground">
                {Math.min(safePage * pageSize, filtered.length)}
              </span>
              {" of "}
              <span className="font-medium text-foreground">
                {filtered.length}
              </span>
            </span>
            {selectedCount > 0 && (
              <span className="hidden sm:inline border-l pl-4">
                {selectedCount} selected ·{" "}
                <span className="font-medium text-foreground">
                  ${selectedTotal.toFixed(2)}
                </span>
              </span>
            )}
            <div className="flex items-center gap-1.5">
              <span className="text-xs">Per page</span>
              <Select
                value={String(pageSize)}
                onValueChange={(v) => {
                  setPageSize(Number(v))
                  setPage(1)
                }}
              >
                <SelectTrigger className="h-7 w-14 text-xs px-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAGE_SIZES.map((s) => (
                    <SelectItem key={s} value={String(s)}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 rounded-lg"
              onClick={() => goPage(1)}
              disabled={safePage === 1}
              aria-label="First page"
            >
              <ChevronsLeft className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 rounded-lg"
              onClick={() => goPage(safePage - 1)}
              disabled={safePage === 1}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            {pageNums.map((p, i) =>
              p === "…" ? (
                <span
                  key={`e${i}`}
                  className="h-8 w-8 flex items-center justify-center text-sm text-muted-foreground"
                >
                  …
                </span>
              ) : (
                <Button
                  key={p}
                  variant={safePage === p ? "default" : "ghost"}
                  size="sm"
                  className={`h-8 w-8 p-0 rounded-lg text-sm ${safePage === p ? "" : "text-muted-foreground hover:text-foreground"}`}
                  onClick={() => goPage(p)}
                  aria-label={`Page ${p}`}
                  aria-current={safePage === p ? "page" : undefined}
                >
                  {p}
                </Button>
              ),
            )}
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 rounded-lg"
              onClick={() => goPage(safePage + 1)}
              disabled={safePage === totalPages}
              aria-label="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 rounded-lg"
              onClick={() => goPage(totalPages)}
              disabled={safePage === totalPages}
              aria-label="Last page"
            >
              <ChevronsRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <WorklogDetail
        worklog={detail}
        freelancer={detail ? getFreelancer(detail.freelancerId) : undefined}
        open={detail !== null}
        onClose={() => setDetail(null)}
        isSelected={detail ? selectedIds.has(detail.id) : false}
        onToggle={() => {
          if (detail) toggleOne(detail.id)
        }}
      />

      <PaymentReview
        open={showReview}
        selectedIds={[...selectedIds].filter((id) =>
          filtered.some((w) => w.id === id),
        )}
        onClose={() => setShowReview(false)}
        onConfirm={() => {
          setSelectedIds(new Set())
          setShowReview(false)
        }}
      />
    </div>
  )
}
