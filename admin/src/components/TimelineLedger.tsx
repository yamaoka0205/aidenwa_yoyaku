import { useEffect, useMemo, useRef } from 'react'
import { todayInTokyo } from '../dates'
import {
  ROW_PX,
  SLOT_MIN,
  SLOT_PX,
  TABLE_COL_PX,
  activeTables,
  hoursForDate,
  minToTime,
  nowMinInTokyo,
  reservationEndMin,
  slotStarts,
  timeToMin,
  timelineRange,
} from '../timeline'
import type { Reservation, Store } from '../types'

type Props = {
  date: string
  store: Store | null
  reservations: Reservation[]
  loading: boolean
  selectedId: string | null
  jumpMin: number | null
  jumpNonce: number
  onPickSlot: (startTime: string, tableId?: string) => void
  onSelect: (reservation: Reservation) => void
}

export function TimelineLedger({
  date,
  store,
  reservations,
  loading,
  selectedId,
  jumpMin,
  jumpNonce,
  onPickSlot,
  onSelect,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const reservationsRef = useRef(reservations)
  useEffect(() => {
    reservationsRef.current = reservations
  }, [reservations])
  const hours = hoursForDate(store, date)
  const tables = activeTables(store)
  const { startMin, endMin } = timelineRange(hours)
  const slots = useMemo(() => slotStarts(startMin, endMin), [startMin, endMin])
  const duration = store?.standardDurationMin || 120
  const lastStartMin = timeToMin(hours?.lastStartTime || hours?.closeTime || '20:00')
  const gridWidth = slots.length * SLOT_PX
  const isToday = date === todayInTokyo()
  const nowMin = nowMinInTokyo()
  const nowLeft =
    isToday && nowMin >= startMin && nowMin <= endMin
      ? ((nowMin - startMin) / SLOT_MIN) * SLOT_PX
      : null

  const unassigned = reservations.filter((r) => !r.tableId || !tables.some((t) => t.tableId === r.tableId))

  useEffect(() => {
    const el = scrollRef.current
    if (!el || loading || hours?.isClosed || !tables.length) return
    const inService = isToday && nowMin >= startMin && nowMin <= endMin
    if (jumpMin == null && !inService) {
      el.scrollTo({ left: 0, behavior: 'auto' })
      return
    }
    const target = jumpMin ?? nowMin
    const slotIndex = Math.max(0, Math.round((target - startMin) / SLOT_MIN))
    const left = slotIndex * SLOT_PX
    el.scrollTo({ left, behavior: jumpMin == null ? 'auto' : 'smooth' })
  }, [date, loading, hours?.isClosed, tables.length, jumpMin, jumpNonce, isToday, nowMin, startMin, endMin])

  if (loading && !store) {
    return <div className="tl-empty">読み込み中…</div>
  }

  if (hours?.isClosed) {
    return (
      <div className="tl-empty">
        <strong>この日は定休日です</strong>
        営業日を選ぶと、卓ごとの予約が並びます。
      </div>
    )
  }

  if (!tables.length) {
    return (
      <div className="tl-empty">
        <strong>席がまだ登録されていません</strong>
        設定画面で卓を追加すると、タイムラインに並びます。
      </div>
    )
  }

  return (
    <div className="tl-wrap">
      <div className="tl-scroll" ref={scrollRef}>
        <div className="tl-board" style={{ width: TABLE_COL_PX + gridWidth }}>
          <div className="tl-head">
            <div className="tl-corner" style={{ width: TABLE_COL_PX }}>
              卓
            </div>
            <div className="tl-times" style={{ width: gridWidth }}>
              {slots.map((m) => (
                <div
                  key={m}
                  className={`tl-time ${m % 60 === 0 ? 'tl-time--hour' : 'tl-time--half'}`}
                  style={{ width: SLOT_PX }}
                >
                  {minToTime(m)}
                </div>
              ))}
            </div>
          </div>

          {tables.map((table) => (
            <TimelineRow
              key={table.tableId}
              title={table.label}
              subtitle={`${table.capacity}名${table.aiBookable ? '' : ' · 当日客用'}`}
              reservations={reservations.filter((r) => r.tableId === table.tableId)}
              startMin={startMin}
              endMin={endMin}
              slots={slots}
              duration={duration}
              gridWidth={gridWidth}
              nowLeft={nowLeft}
              nowLabel={nowLeft != null ? minToTime(nowMin) : null}
              lastStartMin={lastStartMin}
              tableId={table.tableId}
              selectedId={selectedId}
              onPickSlot={onPickSlot}
              onSelect={onSelect}
            />
          ))}

          {unassigned.length ? (
            <TimelineRow
              title="卓未定"
              subtitle={`${unassigned.length}件`}
              reservations={unassigned}
              startMin={startMin}
              endMin={endMin}
              slots={slots}
              duration={duration}
              gridWidth={gridWidth}
              nowLeft={nowLeft}
              nowLabel={nowLeft != null ? minToTime(nowMin) : null}
              lastStartMin={lastStartMin}
              selectedId={selectedId}
              onPickSlot={onPickSlot}
              onSelect={onSelect}
            />
          ) : null}
        </div>
      </div>

      <div className="tl-foot">
        <p className="tl-legend">
          <span className="tl-legend__swatch tl-legend__swatch--manual" />
          手入力
          <span className="tl-legend__swatch tl-legend__swatch--phone" />
          電話AI
        </p>
        <p className="tl-hint">
          {reservations.length === 0
            ? 'この日の予約はまだありません。空き枠をタップすると予約できます。'
            : '空き枠をタップして予約。帯をタップして詳細。横に動かすと夜の時間が見えます。'}
        </p>
      </div>
    </div>
  )
}

function TimelineRow({
  title,
  subtitle,
  reservations,
  startMin,
  endMin,
  slots,
  duration,
  gridWidth,
  nowLeft,
  nowLabel,
  lastStartMin,
  tableId,
  selectedId,
  onPickSlot,
  onSelect,
}: {
  title: string
  subtitle: string
  reservations: Reservation[]
  startMin: number
  endMin: number
  slots: number[]
  duration: number
  gridWidth: number
  nowLeft: number | null
  nowLabel: string | null
  lastStartMin: number
  tableId?: string
  selectedId: string | null
  onPickSlot: (startTime: string, tableId?: string) => void
  onSelect: (r: Reservation) => void
}) {
  return (
    <div className="tl-row" style={{ height: ROW_PX }}>
      <div className="tl-table" style={{ width: TABLE_COL_PX }}>
        <strong>{title}</strong>
        <span>{subtitle}</span>
      </div>
      <div className="tl-track" style={{ width: gridWidth }}>
        {slots.map((m) => {
          const occupied = reservations.some((r) => {
            const start = timeToMin(r.startTime)
            const end = reservationEndMin(r, duration)
            return m < end && m + SLOT_MIN > start
          })
          const afterLast = m > lastStartMin
          return (
            <button
              key={m}
              type="button"
              className={`tl-cell ${m % 60 === 0 ? 'tl-cell--hour' : ''} ${afterLast ? 'tl-cell--late' : ''}`}
              style={{ width: SLOT_PX }}
              disabled={afterLast || occupied}
              aria-label={`${title} ${minToTime(m)} に予約を入れる`}
              onClick={() => onPickSlot(minToTime(m), tableId)}
            />
          )
        })}
        {reservations.map((r) => {
          const start = Math.max(timeToMin(r.startTime), startMin)
          const end = Math.min(reservationEndMin(r, duration), endMin)
          if (end <= startMin || start >= endMin) return null
          const left = ((start - startMin) / SLOT_MIN) * SLOT_PX
          const width = Math.max(((end - start) / SLOT_MIN) * SLOT_PX - 6, 56)
          const compact = width < 120
          return (
            <button
              key={r.reservationId}
              type="button"
              className={`tl-bar ${r.source === 'ai_phone' ? 'tl-bar--phone' : ''} ${
                selectedId === r.reservationId ? 'tl-bar--selected' : ''
              } ${compact ? 'tl-bar--compact' : ''}`}
              style={{ left, width }}
              onClick={(e) => {
                e.stopPropagation()
                onSelect(r)
              }}
            >
              {compact ? null : <span className="tl-bar__party">{r.partySize}</span>}
              <span className="tl-bar__body">
                <span className="tl-bar__name">
                  {compact ? `${r.partySize} ${r.customerName}` : `${r.customerName}様`}
                </span>
                {compact ? null : (
                  <span className="tl-bar__time">
                    {r.startTime}〜{r.endTime}
                  </span>
                )}
              </span>
            </button>
          )
        })}
        {nowLeft != null ? (
          <div className="tl-now" style={{ left: nowLeft }} aria-hidden>
            {nowLabel ? <span>{nowLabel}</span> : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}
