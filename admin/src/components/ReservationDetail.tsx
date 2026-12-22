import { useEffect } from 'react'
import { tableLabel } from '../timeline'
import type { Reservation, Store } from '../types'

type Props = {
  reservation: Reservation
  store: Store | null
  onClose: () => void
}

export function ReservationDetail({ reservation, store, onClose }: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const phone = reservation.customerPhone?.trim()

  return (
    <>
      <button type="button" className="tl-detail-backdrop" aria-label="詳細を閉じる" onClick={onClose} />
      <aside className="tl-detail" role="dialog" aria-label="予約の詳細">
        <div className="tl-detail__head">
          <div>
            <p className="tl-detail__kicker">予約の詳細</p>
            <h2>{reservation.customerName} 様</h2>
          </div>
          <button type="button" className="btn btn-ghost" onClick={onClose} aria-label="閉じる">
            ×
          </button>
        </div>
        <dl className="tl-detail__list">
          <div>
            <dt>時間</dt>
            <dd>
              {reservation.startTime}〜{reservation.endTime}
            </dd>
          </div>
          <div>
            <dt>人数</dt>
            <dd>{reservation.partySize}名</dd>
          </div>
          <div>
            <dt>卓</dt>
            <dd>{tableLabel(store, reservation.tableId)}</dd>
          </div>
          <div>
            <dt>経路</dt>
            <dd>{reservation.source === 'ai_phone' ? '電話AI' : '手入力'}</dd>
          </div>
          <div>
            <dt>電話</dt>
            <dd>
              {phone ? (
                <a href={`tel:${phone}`}>{phone}</a>
              ) : (
                '未登録'
              )}
            </dd>
          </div>
        </dl>
      </aside>
    </>
  )
}
