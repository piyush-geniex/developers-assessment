import { Freelancer, Worklog, TimeEntry } from './types'

// Mock Freelancers
export const freelancers: Freelancer[] = [
  {
    id: 'f1',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    hourlyRate: 75,
  },
  {
    id: 'f2',
    name: 'Bob Smith',
    email: 'bob@example.com',
    hourlyRate: 85,
  },
  {
    id: 'f3',
    name: 'Carol Williams',
    email: 'carol@example.com',
    hourlyRate: 95,
  },
  {
    id: 'f4',
    name: 'David Brown',
    email: 'david@example.com',
    hourlyRate: 65,
  },
  {
    id: 'f5',
    name: 'Eva Martinez',
    email: 'eva@example.com',
    hourlyRate: 80,
  },
]

// Pre-defined time entries with static data (no generation at runtime)
const timeEntriesData: Record<string, TimeEntry[]> = {
  w1: [
    { id: 'w1-te1', worklogId: 'w1', description: 'Implemented user authentication flow', startTime: '09:00', endTime: '13:00', hours: 4, date: '2026-03-01' },
    { id: 'w1-te2', worklogId: 'w1', description: 'Fixed responsive layout issues', startTime: '10:00', endTime: '13:00', hours: 3, date: '2026-03-02' },
    { id: 'w1-te3', worklogId: 'w1', description: 'Added unit tests for API endpoints', startTime: '11:00', endTime: '16:00', hours: 5, date: '2026-03-03' },
    { id: 'w1-te4', worklogId: 'w1', description: 'Refactored database queries', startTime: '09:00', endTime: '11:00', hours: 2, date: '2026-03-04' },
    { id: 'w1-te5', worklogId: 'w1', description: 'Created documentation for components', startTime: '10:00', endTime: '16:00', hours: 6, date: '2026-03-05' },
  ],
  w2: [
    { id: 'w2-te1', worklogId: 'w2', description: 'Implemented user authentication flow', startTime: '09:00', endTime: '13:00', hours: 4, date: '2026-03-03' },
    { id: 'w2-te2', worklogId: 'w2', description: 'Fixed responsive layout issues', startTime: '10:00', endTime: '13:00', hours: 3, date: '2026-03-04' },
    { id: 'w2-te3', worklogId: 'w2', description: 'Added unit tests for API endpoints', startTime: '11:00', endTime: '16:00', hours: 5, date: '2026-03-05' },
    { id: 'w2-te4', worklogId: 'w2', description: 'Refactored database queries', startTime: '09:00', endTime: '11:00', hours: 2, date: '2026-03-06' },
  ],
  w3: [
    { id: 'w3-te1', worklogId: 'w3', description: 'Implemented user authentication flow', startTime: '09:00', endTime: '13:00', hours: 4, date: '2026-03-05' },
    { id: 'w3-te2', worklogId: 'w3', description: 'Fixed responsive layout issues', startTime: '10:00', endTime: '13:00', hours: 3, date: '2026-03-06' },
    { id: 'w3-te3', worklogId: 'w3', description: 'Added unit tests for API endpoints', startTime: '11:00', endTime: '16:00', hours: 5, date: '2026-03-07' },
    { id: 'w3-te4', worklogId: 'w3', description: 'Refactored database queries', startTime: '09:00', endTime: '11:00', hours: 2, date: '2026-03-08' },
    { id: 'w3-te5', worklogId: 'w3', description: 'Created documentation for components', startTime: '10:00', endTime: '16:00', hours: 6, date: '2026-03-09' },
    { id: 'w3-te6', worklogId: 'w3', description: 'Reviewed and merged pull requests', startTime: '11:00', endTime: '15:00', hours: 4, date: '2026-03-10' },
  ],
  w4: [
    { id: 'w4-te1', worklogId: 'w4', description: 'Implemented user authentication flow', startTime: '09:00', endTime: '13:00', hours: 4, date: '2026-03-08' },
    { id: 'w4-te2', worklogId: 'w4', description: 'Fixed responsive layout issues', startTime: '10:00', endTime: '13:00', hours: 3, date: '2026-03-09' },
    { id: 'w4-te3', worklogId: 'w4', description: 'Added unit tests for API endpoints', startTime: '11:00', endTime: '16:00', hours: 5, date: '2026-03-10' },
  ],
  w5: [
    { id: 'w5-te1', worklogId: 'w5', description: 'Implemented user authentication flow', startTime: '09:00', endTime: '13:00', hours: 4, date: '2026-03-10' },
    { id: 'w5-te2', worklogId: 'w5', description: 'Fixed responsive layout issues', startTime: '10:00', endTime: '13:00', hours: 3, date: '2026-03-11' },
    { id: 'w5-te3', worklogId: 'w5', description: 'Added unit tests for API endpoints', startTime: '11:00', endTime: '16:00', hours: 5, date: '2026-03-12' },
    { id: 'w5-te4', worklogId: 'w5', description: 'Refactored database queries', startTime: '09:00', endTime: '11:00', hours: 2, date: '2026-03-13' },
    { id: 'w5-te5', worklogId: 'w5', description: 'Created documentation for components', startTime: '10:00', endTime: '16:00', hours: 6, date: '2026-03-14' },
  ],
  w6: [
    { id: 'w6-te1', worklogId: 'w6', description: 'Implemented user authentication flow', startTime: '09:00', endTime: '13:00', hours: 4, date: '2026-03-12' },
    { id: 'w6-te2', worklogId: 'w6', description: 'Fixed responsive layout issues', startTime: '10:00', endTime: '13:00', hours: 3, date: '2026-03-13' },
    { id: 'w6-te3', worklogId: 'w6', description: 'Added unit tests for API endpoints', startTime: '11:00', endTime: '16:00', hours: 5, date: '2026-03-14' },
    { id: 'w6-te4', worklogId: 'w6', description: 'Refactored database queries', startTime: '09:00', endTime: '11:00', hours: 2, date: '2026-03-15' },
  ],
  w7: [
    { id: 'w7-te1', worklogId: 'w7', description: 'Implemented user authentication flow', startTime: '09:00', endTime: '13:00', hours: 4, date: '2026-03-14' },
    { id: 'w7-te2', worklogId: 'w7', description: 'Fixed responsive layout issues', startTime: '10:00', endTime: '13:00', hours: 3, date: '2026-03-15' },
    { id: 'w7-te3', worklogId: 'w7', description: 'Added unit tests for API endpoints', startTime: '11:00', endTime: '16:00', hours: 5, date: '2026-03-16' },
  ],
  w8: [
    { id: 'w8-te1', worklogId: 'w8', description: 'Implemented user authentication flow', startTime: '09:00', endTime: '13:00', hours: 4, date: '2026-03-16' },
    { id: 'w8-te2', worklogId: 'w8', description: 'Fixed responsive layout issues', startTime: '10:00', endTime: '13:00', hours: 3, date: '2026-03-17' },
  ],
}

// Mock Worklogs with pre-calculated totals
export const worklogs: Worklog[] = [
  {
    id: 'w1',
    taskName: 'E-commerce Platform Development',
    taskDescription: 'Building the frontend for the new e-commerce platform with React and Next.js',
    freelancerId: 'f1',
    freelancer: freelancers[0],
    timeEntries: timeEntriesData.w1,
    totalHours: 20, // 4+3+5+2+6
    totalEarnings: 1500, // 20 * 75
    status: 'pending',
    createdAt: '2026-03-01T00:00:00Z',
    updatedAt: '2026-03-05T00:00:00Z',
  },
  {
    id: 'w2',
    taskName: 'API Integration',
    taskDescription: 'Integrating payment gateway and shipping APIs',
    freelancerId: 'f2',
    freelancer: freelancers[1],
    timeEntries: timeEntriesData.w2,
    totalHours: 14, // 4+3+5+2
    totalEarnings: 1190, // 14 * 85
    status: 'pending',
    createdAt: '2026-03-03T00:00:00Z',
    updatedAt: '2026-03-06T00:00:00Z',
  },
  {
    id: 'w3',
    taskName: 'Mobile App UI Design',
    taskDescription: 'Creating UI designs and prototypes for the mobile application',
    freelancerId: 'f3',
    freelancer: freelancers[2],
    timeEntries: timeEntriesData.w3,
    totalHours: 24, // 4+3+5+2+6+4
    totalEarnings: 2280, // 24 * 95
    status: 'approved',
    createdAt: '2026-03-05T00:00:00Z',
    updatedAt: '2026-03-10T00:00:00Z',
  },
  {
    id: 'w4',
    taskName: 'Database Optimization',
    taskDescription: 'Optimizing database queries and implementing caching strategies',
    freelancerId: 'f4',
    freelancer: freelancers[3],
    timeEntries: timeEntriesData.w4,
    totalHours: 12, // 4+3+5
    totalEarnings: 780, // 12 * 65
    status: 'pending',
    createdAt: '2026-03-08T00:00:00Z',
    updatedAt: '2026-03-10T00:00:00Z',
  },
  {
    id: 'w5',
    taskName: 'Testing and QA',
    taskDescription: 'Writing comprehensive tests and performing quality assurance',
    freelancerId: 'f5',
    freelancer: freelancers[4],
    timeEntries: timeEntriesData.w5,
    totalHours: 20, // 4+3+5+2+6
    totalEarnings: 1600, // 20 * 80
    status: 'pending',
    createdAt: '2026-03-10T00:00:00Z',
    updatedAt: '2026-03-14T00:00:00Z',
  },
  {
    id: 'w6',
    taskName: 'User Dashboard Development',
    taskDescription: 'Building the user dashboard with analytics and reporting features',
    freelancerId: 'f1',
    freelancer: freelancers[0],
    timeEntries: timeEntriesData.w6,
    totalHours: 14, // 4+3+5+2
    totalEarnings: 1050, // 14 * 75
    status: 'paid',
    createdAt: '2026-03-12T00:00:00Z',
    updatedAt: '2026-03-15T00:00:00Z',
  },
  {
    id: 'w7',
    taskName: 'Security Audit',
    taskDescription: 'Performing security audit and implementing fixes',
    freelancerId: 'f2',
    freelancer: freelancers[1],
    timeEntries: timeEntriesData.w7,
    totalHours: 12, // 4+3+5
    totalEarnings: 1020, // 12 * 85
    status: 'pending',
    createdAt: '2026-03-14T00:00:00Z',
    updatedAt: '2026-03-16T00:00:00Z',
  },
  {
    id: 'w8',
    taskName: 'Documentation',
    taskDescription: 'Writing technical documentation and API guides',
    freelancerId: 'f3',
    freelancer: freelancers[2],
    timeEntries: timeEntriesData.w8,
    totalHours: 7, // 4+3
    totalEarnings: 665, // 7 * 95
    status: 'rejected',
    createdAt: '2026-03-16T00:00:00Z',
    updatedAt: '2026-03-17T00:00:00Z',
  },
]

// API-like functions to simulate backend responses
export function getWorklogs(): Worklog[] {
  return worklogs
}

export function getWorklogById(id: string): Worklog | undefined {
  return worklogs.find(w => w.id === id)
}

export function getFreelancers(): Freelancer[] {
  return freelancers
}

export function getWorklogsByDateRange(from: Date, to: Date): Worklog[] {
  return worklogs.filter(worklog => {
    const worklogDate = new Date(worklog.createdAt)
    return worklogDate >= from && worklogDate <= to
  })
}

export function getWorklogsByFreelancer(freelancerId: string): Worklog[] {
  return worklogs.filter(w => w.freelancerId === freelancerId)
}

export function updateWorklogStatus(id: string, status: Worklog['status'], rejectionReason?: string) {
  const index = worklogs.findIndex(w => w.id === id)
  if (index !== -1) {
    worklogs[index] = {
      ...worklogs[index],
      status,
      rejectionReason,
      updatedAt: new Date().toISOString()
    }
    return worklogs[index]
  }
  return undefined
}
