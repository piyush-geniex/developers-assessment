import { useSyncExternalStore } from "react"
import { subscribe, getWorklogs, getFreelancers, getTimeEntries, getFreelancerMap } from "@/data/worklog-store"

export function useWorklogs() {
  return useSyncExternalStore(subscribe, getWorklogs)
}

export function useFreelancers() {
  return useSyncExternalStore(subscribe, getFreelancers)
}

export function useTimeEntries() {
  return useSyncExternalStore(subscribe, getTimeEntries)
}

export function useFreelancerMap() {
  return useSyncExternalStore(subscribe, getFreelancerMap)
}
