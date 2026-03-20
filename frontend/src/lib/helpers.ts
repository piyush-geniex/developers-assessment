import { freelancers } from "@/lib/mock-data/freelancers";
import { TimeEntry, Freelancer } from "@/lib/types";

export function getFreelancer(freelancerId: string): Freelancer {
  return freelancers.find((f) => f.id === freelancerId)!;
}

export function getTotalHours(entries: TimeEntry[]): number {
  return entries.reduce((sum, e) => sum + e.hoursLogged, 0);
}

export function calculateEarnings(
  entries: TimeEntry[],
  hourlyRate: number
): number {
  return getTotalHours(entries) * hourlyRate;
}

export function filterEntriesInRange(
  entries: TimeEntry[],
  from: Date,
  to: Date
): TimeEntry[] {
  return entries.filter((e) => {
    const date = new Date(e.date);
    return date >= from && date <= to;
  });
}

