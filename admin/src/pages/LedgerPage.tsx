import { useCallback, useEffect, useState } from 'react'
import { getStore, listReservations } from '../api'
import { formatDateLedger, shiftDate, todayInTokyo } from '../dates'
import { ReservationDetail } from '../components/ReservationDetail'
import { ReservationSheet } from '../components/ReservationSheet'
import { TimelineLedger } from '../components/TimelineLedger'
import { DINNER_MIN, LUNCH_MIN, tableLabel } from '../timeline'
import type { Reservation, Store } from '../types'

type Props = {
  onToast: (message: string) => void
}

export function LedgerPage({ onToast }: Props) {
  const [date, setDate] = useState(todayInTokyo())
  const [rows, setRows] = useState<Reservation[]>([])
  const [count, setCount] = useState(0)
  const [partyTotal, setPartyTotal] = useState(0)
  const [store, setStore] = useState<Store | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [sheetStart, setSheetStart] = useState<string | undefined>(undefined)
  const [sheetTableId, setSheetTableId] = useState<string | undefined>(undefined)
  const [view, setView] = useState<'timeline' | 'list'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 720 ? 'list' : 'timeline',
  )
  const [selected, setSelected] = useState<Reservation | null>(null)
  const [jumpMin, setJumpMin] = useState<number | null>(null)
  const [jumpNonce, setJumpNonce] = useState(0)
  const today = todayInTokyo()
  const tomorrow = shiftDate(today, 1)

  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [list, storeRes] = await Promise.all([listReservations(date), getStore()])
      setRows(list.reservations || [])
      setCount(list.count || 0)
      setPartyTotal(list.partyTotal || 0)
      setStore(storeRes)
    } catch (err) {
      setError(err instanceof Error ? err.message : '読み込みに失敗しました')
    } finally {
      setLoading(false)
    }
  }, [date])

  useEffect(() => {
    void reload()
  }, [reload])

  useEffect(() => {
    setRows([])
    setSelected(null)
    setJumpMin(null)
  }, [date])

  function openSheet(startTime?: string, tableId?: string) {
    setSelected(null)
    setSheetStart(startTime)
    setSheetTableId(tableId)
    setSheetOpen(true)
  }

  return (
    <div className="ledger-page">
      <header className="topbar">
        <div>
          <h1>予約台帳</h1>
          <div className="store-chip" style={{ marginTop: 8 }}>
            {store?.name || '店舗を読み込み中…'}
          </div>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => openSheet()}>
          ＋ 予約を入れる
        </button>
      </header>

      <div className="content content--ledger">
        {error ? <div className="status-banner">読み込みエラー: {error}</div> : null}

        <div className="toolbar toolbar--ledger">
          <div className="date-nav">
            <button type="button" aria-label="前日" onClick={() => setDate((d) => shiftDate(d, -1))}>
              ‹
            </button>
            <div className="date-label">{formatDateLedger(date)}</div>
            <button type="button" aria-label="翌日" onClick={() => setDate((d) => shiftDate(d, 1))}>
              ›
            </button>
          </div>
          <button
            type="button"
            className={`btn btn-ghost ${date === today ? 'active' : ''}`}
            onClick={() => setDate(today)}
          >
            今日
          </button>
          <button
            type="button"
            className={`btn btn-ghost ${date === tomorrow ? 'active' : ''}`}
            onClick={() => setDate(tomorrow)}
          >
            明日
          </button>
          {view === 'timeline' ? (
            <>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setJumpMin(LUNCH_MIN)
                  setJumpNonce((n) => n + 1)
                }}
              >
                ランチ
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setJumpMin(DINNER_MIN)
                  setJumpNonce((n) => n + 1)
                }}
              >
                ディナー
              </button>
            </>
          ) : null}
          <div className="view-switch" role="tablist" aria-label="表示切替">
            <button
              type="button"
              role="tab"
              aria-selected={view === 'timeline'}
              className={view === 'timeline' ? 'active' : ''}
              onClick={() => setView('timeline')}
            >
              タイムライン
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'list'}
              className={view === 'list' ? 'active' : ''}
              onClick={() => setView('list')}
            >
              一覧
            </button>
          </div>
          <button type="button" className="btn btn-ghost" onClick={() => void reload()} disabled={loading}>
            {loading ? '更新中' : '更新'}
          </button>
        </div>

        <div className="summary summary--ledger">
          <span>
            予約 <strong>{count}</strong>組
          </span>
          <span>
            人数 <strong>{partyTotal}</strong>名
          </span>
          <span>
            利用時間 <strong>{store ? `${store.standardDurationMin}分` : '—'}</strong>
          </span>
        </div>

        {view === 'timeline' ? (
          <TimelineLedger
            date={date}
            store={store}
            reservations={rows}
            loading={loading}
            selectedId={selected?.reservationId ?? null}
            jumpMin={jumpMin}
            jumpNonce={jumpNonce}
            onPickSlot={(startTime, tableId) => openSheet(startTime, tableId)}
            onSelect={setSelected}
          />
        ) : (
          <div className="ledger">
            {loading && rows.length === 0 ? (
              <div className="ledger-empty">読み込み中…</div>
            ) : rows.length === 0 ? (
              <div className="ledger-empty">
                <strong>この日の予約はまだありません</strong>
                右上の「予約を入れる」か、電話AIからの予約がここに並びます。
              </div>
            ) : (
              [...rows]
                .sort((a, b) => a.startTime.localeCompare(b.startTime) || a.customerName.localeCompare(b.customerName))
                .map((r) => (
                <button
                  type="button"
                  className={`res-row ${selected?.reservationId === r.reservationId ? 'res-row--selected' : ''}`}
                  key={r.reservationId}
                  onClick={() => setSelected(r)}
                >
                  <div className="res-time">{r.startTime}</div>
                  <div className="res-party">{r.partySize}</div>
                  <div>
                    <div className="res-name">{r.customerName} 様</div>
                    <div className="res-meta">
                      <span>
                        {r.startTime}〜{r.endTime}
                      </span>
                      <span>{tableLabel(store, r.tableId)}</span>
                      {r.customerPhone ? <span>{r.customerPhone}</span> : null}
                      <span className={`badge ${r.source === 'ai_phone' ? 'badge-phone' : 'badge-manual'}`}>
                        {r.source === 'ai_phone' ? '電話AI' : '手入力'}
                      </span>
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {selected ? (
        <ReservationDetail reservation={selected} store={store} onClose={() => setSelected(null)} />
      ) : null}

      <ReservationSheet
        open={sheetOpen}
        date={date}
        store={store}
        initialStartTime={sheetStart}
        initialTableId={sheetTableId}
        onClose={() => setSheetOpen(false)}
        onCreated={(summary) => {
          onToast(summary)
          void reload()
        }}
      />
    </div>
  )
}
