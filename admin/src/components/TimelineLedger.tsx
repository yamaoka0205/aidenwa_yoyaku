import { useEffect, useMemo, useState } from 'react'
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
  onPickSlot: (startTime: string, tableId?: string) => void
}

export function TimelineLedger({ date, store, reservations, loading, onPickSlot }: Props) {
  const [selected, setSelected] = useState<Reservation | null>(null)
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
    setSelected(null)
  }, [date])

  if (loading) {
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
      <div className="tl-scroll">
        <div className="tl-board" style={{ width: TABLE_COL_PX + gridWidth }}>
          <div className="tl-head">
            <div className="tl-corner" style={{ width: TABLE_COL_PX }}>
              テーブル／定員
            </div>
            <div className="tl-times" style={{ width: gridWidth }}>
              {slots.map((m) => (
                <div key={m} className="tl-time" style={{ width: SLOT_PX }}>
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
              lastStartMin={lastStartMin}
              tableId={table.tableId}
              onPickSlot={onPickSlot}
              onSelect={setSelected}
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
              lastStartMin={lastStartMin}
              onPickSlot={onPickSlot}
              onSelect={setSelected}
            />
          ) : null}
        </div>
      </div>

      <p className="tl-legend">
        <span className="tl-legend__swatch tl-legend__swatch--manual" />
        手入力
        <span className="tl-legend__swatch tl-legend__swatch--phone" />
        電話AI
        <span>空き枠をタップすると、その卓と時刻で予約できます</span>
      </p>
      {reservations.length === 0 ? (
        <p className="tl-hint">この日の予約はまだありません。空き枠をタップするか、「予約を入れる」から登録できます。</p>
      ) : null}

      {selected ? (
        <aside className="tl-detail" role="dialog" aria-label="予約の詳細">
          <div className="tl-detail__head">
            <h2>{selected.customerName} 様</h2>
            <button type="button" className="btn btn-ghost" onClick={() => setSelected(null)} aria-label="閉じる">
              ×
            </button>
          </div>
          <dl className="tl-detail__list">
            <div>
              <dt>時間</dt>
              <dd>
                {selected.startTime}〜{selected.endTime}
              </dd>
            </div>
            <div>
              <dt>人数</dt>
              <dd>{selected.partySize}名</dd>
            </div>
            <div>
              <dt>卓</dt>
              <dd>{tables.find((t) => t.tableId === selected.tableId)?.label || selected.tableId || '卓未定'}</dd>
            </div>
            <div>
              <dt>経路</dt>
              <dd>{selected.source === 'ai_phone' ? '電話AI' : '手入力'}</dd>
            </div>
            {selected.customerPhone ? (
              <div>
                <dt>電話</dt>
                <dd>{selected.customerPhone}</dd>
              </div>
            ) : null}
          </dl>
        </aside>
      ) : null}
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
  lastStartMin,
  tableId,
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
  lastStartMin: number
  tableId?: string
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
          return (
            <button
              key={m}
              type="button"
              className="tl-cell"
              style={{ width: SLOT_PX }}
              disabled={m > lastStartMin || occupied}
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
          const width = Math.max(((end - start) / SLOT_MIN) * SLOT_PX - 6, 48)
          return (
            <button
              key={r.reservationId}
              type="button"
              className={`tl-bar ${r.source === 'ai_phone' ? 'tl-bar--phone' : ''}`}
              style={{ left, width }}
              onClick={(e) => {
                e.stopPropagation()
                onSelect(r)
              }}
            >
              <span className="tl-bar__time">
                {r.startTime}〜{r.endTime}
              </span>
              <span className="tl-bar__name">
                {r.customerName}様（{r.partySize}名）
              </span>
            </button>
          )
        })}
        {nowLeft != null ? <div className="tl-now" style={{ left: nowLeft }} aria-hidden /> : null}
      </div>
    </div>
  )
}
