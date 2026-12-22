import type { CallRecord, ListReservationsResponse, Store, StoreFaq, StoreHours, StoreTable } from './types'
import { PRODUCTION_API_BASE } from './deployConfig'

const TOKEN_KEY = 'bookingapp.accessToken'

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setStoredToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export type AuthSession = {
  status: string
  userId: string
  tenantId: string
  displayName: string
  email: string
  role: string
  storeName?: string
  accessToken?: string
}

function baseUrl(): string {
  if (import.meta.env.DEV) return '/api'
  const fromEnv = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '')
  if (fromEnv) return fromEnv
  return PRODUCTION_API_BASE
}

async function post<T>(
  path: string,
  body: Record<string, unknown> = {},
  opts?: { auth?: boolean },
): Promise<T> {
  const headers: Record<string, string> = { 'content-type': 'application/json' }
  if (opts?.auth !== false) {
    const token = getStoredToken()
    if (token) headers.authorization = `Bearer ${token}`
  }
  let res: Response
  try {
    res = await fetch(`${baseUrl()}${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('api_unreachable')
  }
  const text = await res.text()
  let data = {} as T & { status?: string; reason?: string }
  if (text) {
    try {
      data = JSON.parse(text) as T & { status?: string; reason?: string }
    } catch {
      throw new Error('api_unreachable')
    }
  }
  if (!res.ok) {
    const reason = data?.reason || data?.status || res.statusText || 'api_unreachable'
    throw new Error(String(reason))
  }
  return data
}

export function login(email: string, password: string) {
  return post<AuthSession & { accessToken: string; storeName?: string }>(
    '/auth/login',
    { email, password },
    { auth: false },
  )
}

export function logout() {
  return post<{ status: string }>('/auth/logout', {})
}

export function authMe() {
  return post<AuthSession>('/auth/me', {})
}

export function listReservations(date: string) {
  return post<ListReservationsResponse>('/reservations/list', { date })
}

export function getStore() {
  return post<Store>('/store/get', {})
}

export function updateStore(input: {
  name?: string
  standardDurationMin?: number
  walkInReserveTables?: number
  maxStartsPer30Min?: number
  shortStayEnabled?: boolean
  minDurationMin?: number
  hours?: StoreHours[]
  faqs?: StoreFaq[]
  tables?: StoreTable[]
}) {
  return post<Store>('/store/update', { ...input })
}

export function listCalls(limit = 50) {
  return post<{ status: string; tenantId: string; count: number; calls: CallRecord[] }>(
    '/calls/list',
    { limit },
  )
}

export function checkAvailability(input: {
  date: string
  startTime: string
  partySize: number
  durationMin?: number
  tableId?: string
}) {
  return post<{
    status: string
    endTime?: string
    tableId?: string
    reason?: string
    standardDurationMin?: number
    durationMin?: number
    reassigned?: { reservationId: string; fromTableId: string; toTableId: string }[]
  }>('/availability/check', {
    date: input.date,
    startTime: input.startTime,
    partySize: input.partySize,
    durationMin: input.durationMin,
    tableId: input.tableId,
  })
}

export function confirmReservation(input: {
  date: string
  startTime: string
  partySize: number
  customerName: string
  customerPhone?: string
  tableId?: string
  durationMin?: number
}) {
  return post<{
    status: string
    reservationId?: string
    endTime?: string
    tableId?: string
    reason?: string
    durationMin?: number
  }>('/reservations/confirm', {
    date: input.date,
    startTime: input.startTime,
    partySize: input.partySize,
    customerName: input.customerName,
    customerPhone: input.customerPhone || undefined,
    tableId: input.tableId || undefined,
    durationMin: input.durationMin,
    source: 'manual',
  })
}

export type ApplicationItem = {
  applicationId: string
  status: string
  storeName: string
  contactName: string
  contactEmail: string
  contactPhone?: string
  note?: string
  address?: string
  latitude?: string
  longitude?: string
  createdAt?: string
  reviewedAt?: string
  tenantId?: string
  rejectReason?: string
}

export function createApplication(input: {
  storeName: string
  contactName: string
  contactEmail: string
  contactPhone?: string
  note?: string
  address?: string
  latitude?: string
  longitude?: string
}) {
  return post<{ status: string; applicationId: string; message?: string }>(
    '/applications/create',
    { ...input },
    { auth: false },
  )
}

export function listApplications(status: string = 'pending') {
  return post<{ status: string; count: number; applications: ApplicationItem[] }>(
    '/applications/list',
    { status },
  )
}

export function reviewApplication(input: {
  applicationId: string
  decision: 'approve' | 'reject'
  rejectReason?: string
}) {
  return post<{
    status: string
    application?: ApplicationItem
    tenantId?: string
    temporaryPassword?: string
    userId?: string
  }>('/applications/review', { ...input })
}
