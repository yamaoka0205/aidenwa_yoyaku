import type { Reservation, Store, StoreHours, StoreTable } from './types'

export const SLOT_MIN = 30
export const SLOT_PX = 80
export const ROW_PX = 72
export const TABLE_COL_PX = 140
export const LUNCH_MIN = 11 * 60
export const DINNER_MIN = 17 * 60

export function timeToMin(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

export function minToTime(total: number): string {
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function hoursForDate(store: Store | null, date: string): StoreHours | null {
  if (!store) return null
  const keys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
  const dow = keys[new Date(`${date}T12:00:00`).getDay()]
  return store.hours.find((h) => h.dow === dow) || null
}

export function activeTables(store: Store | null): StoreTable[] {
  return (store?.tables || [])
    .filter((t) => t.active !== false)
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder || a.tableId.localeCompare(b.tableId))
}

export function timelineRange(hours: StoreHours | null): { startMin: number; endMin: number } {
  const startMin = timeToMin(hours?.openTime || '11:00')
  const closeMin = timeToMin(hours?.closeTime || '22:00')
  const endMin = closeMin > startMin ? closeMin : startMin + 60
  return { startMin, endMin }
}

export function slotStarts(startMin: number, endMin: number, step = SLOT_MIN): number[] {
  const out: number[] = []
  for (let t = startMin; t < endMin; t += step) out.push(t)
  return out
}

export function reservationEndMin(r: Reservation, fallbackDuration: number): number {
  if (r.endTime) return timeToMin(r.endTime)
  return timeToMin(r.startTime) + fallbackDuration
}

export function tableLabel(store: Store | null, tableId?: string): string {
  if (!tableId) return '卓未定'
  return store?.tables.find((t) => t.tableId === tableId)?.label || tableId
}

export function nowMinInTokyo(): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tokyo',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date())
  const hour = Number(parts.find((p) => p.type === 'hour')?.value || 0)
  const minute = Number(parts.find((p) => p.type === 'minute')?.value || 0)
  return hour * 60 + minute
}
