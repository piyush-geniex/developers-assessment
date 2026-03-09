import type {
  PaymentConfirmRequest,
  PaymentConfirmResponse,
  PaymentReviewRequest,
  PaymentReviewResponse,
  WorklogDetailResponse,
  WorklogFilterRequest,
  WorklogFilterResponse,
} from "@/lib/worklog-types"

const API_BASE = `${import.meta.env.VITE_API_URL}/api/v1`

const getToken = () => localStorage.getItem("access_token") || ""

const request = async <T>(
  path: string,
  method: "GET" | "POST",
  body?: unknown,
): Promise<T> => {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }
  return response.json() as Promise<T>
}

export const worklogsApi = {
  list(payload: WorklogFilterRequest): Promise<WorklogFilterResponse> {
    return request<WorklogFilterResponse>("/worklogs/search", "POST", payload)
  },

  detail(worklogId: string): Promise<WorklogDetailResponse> {
    return request<WorklogDetailResponse>(`/worklogs/${worklogId}`, "GET")
  },

  review(payload: PaymentReviewRequest): Promise<PaymentReviewResponse> {
    return request<PaymentReviewResponse>("/payments/review", "POST", payload)
  },

  confirm(payload: PaymentConfirmRequest): Promise<PaymentConfirmResponse> {
    return request<PaymentConfirmResponse>("/payments/confirm", "POST", payload)
  },
}

export const formatUSD = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value)
