export interface Freelancer {
  id: string;
  name: string;
  email: string;
  avatarInitials: string;
}

export interface TimeEntry {
  id: string;
  worklogId: string;
  date: string; // ISO date string
  description: string;
  hours: number;
  hourlyRate: number; // USD
}

export interface Worklog {
  id: string;
  taskName: string;
  freelancerId: string;
  startDate: string; // ISO date string
  endDate: string;   // ISO date string
  status: "pending" | "paid" | "excluded";
  timeEntries: TimeEntry[];
}

export interface PaymentSummary {
  freelancerId: string;
  worklogIds: string[];
  totalHours: number;
  totalAmount: number;
}

// Derived / computed helpers
export interface WorklogWithComputed extends Worklog {
  freelancer: Freelancer;
  totalHours: number;
  totalEarnings: number;
}
