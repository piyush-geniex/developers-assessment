import {
  freelancersResponse,
  paymentSummariesResponse,
  timeEntriesResponse,
  worklogsResponse,
} from "@/mock/worklogData"

const API_URL = import.meta.env.VITE_API_URL || "https://mock.geniex-payments.local"

const mockDelay = async () => {
  await new Promise((resolve) => {
    setTimeout(resolve, 250)
  })
}

export const fetchWorklogs = async (): Promise<any> => {
  const endpoint = `${API_URL}/api/v1/worklogs`
  await mockDelay()
  return { ...worklogsResponse, endpoint }
}

export const fetchTimeEntries = async (): Promise<any> => {
  const endpoint = `${API_URL}/api/v1/time-entries`
  await mockDelay()
  return { ...timeEntriesResponse, endpoint }
}

export const fetchFreelancers = async (): Promise<any> => {
  const endpoint = `${API_URL}/api/v1/freelancers`
  await mockDelay()
  return { ...freelancersResponse, endpoint }
}

export const fetchPaymentSummaries = async (): Promise<any> => {
  const endpoint = `${API_URL}/api/v1/payment-summaries`
  await mockDelay()
  return { ...paymentSummariesResponse, endpoint }
}
