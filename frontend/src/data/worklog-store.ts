import worklogsJson from "@/data/worklogs.json"
import freelancersJson from "@/data/freelancers.json"
import timeEntriesJson from "@/data/time-entries.json"

export type WorklogStatus = "pending" | "approved" | "rejected" | "paid"

export interface Worklog {
  id: string
  task: string
  description: string
  project: string
  freelancer_id: string
  status: WorklogStatus
  period_start: string
  period_end: string
  created_at: string
  updated_at: string
}

export interface Freelancer {
  id: string
  name: string
  email: string
  role: string
  hourly_rate: number
  avatar_url: string | null
}

export interface TimeEntry {
  id: string
  worklog_id: string
  freelancer_id: string
  description: string
  hours: number
  time_start: string
  time_end: string
  date: string
  billable: boolean
  notes: string | null
  created_at: string
}

// In-memory store that persists across page navigations within the session
let worklogs: Worklog[] = [...worklogsJson] as Worklog[]
const freelancers: Freelancer[] = freelancersJson as Freelancer[]
const timeEntries: TimeEntry[] = timeEntriesJson as TimeEntry[]

// Listeners for reactive updates
type Listener = () => void
const listeners = new Set<Listener>()

function notify() {
  for (const fn of listeners) fn()
}

export function subscribe(fn: Listener) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function getWorklogs() {
  return worklogs
}

export function getFreelancers() {
  return freelancers
}

export function getTimeEntries() {
  return timeEntries
}

// Cache the freelancer map since freelancers never change
const freelancerMap: Record<string, Freelancer> = {}
for (const f of freelancers) freelancerMap[f.id] = f

export function getFreelancerMap() {
  return freelancerMap
}

export function updateWorklogStatus(id: string, status: WorklogStatus) {
  worklogs = worklogs.map((wl) =>
    wl.id === id ? { ...wl, status } : wl,
  )
  notify()
}

export function markWorklogsPaid(ids: string[]) {
  const idSet = new Set(ids)
  worklogs = worklogs.map((wl) =>
    idSet.has(wl.id) ? { ...wl, status: "paid" as WorklogStatus } : wl,
  )
  notify()
}
