export type Freelancer = {
  id: string;
  name: string;
  email: string;
  hourlyRate: number;
  avatarUrl?: string;
};

export type TimeEntry = {
  id: string;
  worklogId: string;
  date: string;
  hoursLogged: number;
  description: string;
};

export type Worklog = {
  id: string;
  freelancerId: string;
  taskTitle: string;
  projectName: string;
  timeEntries: TimeEntry[];
};
