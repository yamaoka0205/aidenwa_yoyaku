import { useEffect, useState } from 'react'
import { listCalls } from '../api'
import type { CallRecord } from '../types'

type Props = {
  onToast: (message: string) => void
}

const RESULT_LABEL: Record<string, string> = {
  reserved: '予約確定',
  transferred: '転送',
  abandoned: '途中終了',
  faq_only: 'FAQのみ',
  full: '満席案内',
}

export function CallsPage({ onToast: _onToast }: Props) {
  const [calls, setCalls] = useState<CallRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    listCalls()
      .then((res) => setCalls(res.calls || []))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <header className="topbar">
        <div>
          <h1>通話履歴</h1>
          <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: 14 }}>
            AI電話の着信結果を新しい順に表示します
          </p>
        </div>
      </header>

      <div className="content">
        {error ? <div className="status-banner">{error}</div> : null}
        {loading ? (
          <p>読み込み中…</p>
        ) : calls.length === 0 ? (
          <div className="empty-state">
            <h2>まだ通話がありません</h2>
            <p>電話で予約が入ると、ここに履歴が並びます。</p>
          </div>
        ) : (
          <div className="call-list">
            {calls.map((c) => (
              <article className="call-item" key={`${c.callId}-${c.startedAt}`}>
                <div className="call-item__main">
                  <div className="call-item__meta">
                    <time dateTime={c.startedAt}>{formatWhen(c.startedAt)}</time>
                    <span className={`badge ${c.channel === 'webrtc' ? 'badge-phone' : 'badge-manual'}`}>
                      {c.channel === 'webrtc' ? 'WebRTC' : '電話'}
                    </span>
                    <span className="badge">{RESULT_LABEL[c.result] || c.result || '—'}</span>
                    {c.transferred ? <span className="badge badge-manual">転送あり</span> : null}
                  </div>
                  <p className="call-item__summary">{c.summary || '要約なし'}</p>
                  <p className="call-item__sub">
                    {[
                      c.durationSec ? `${c.durationSec}秒` : null,
                      c.callerNumber ? `発信 ${c.callerNumber}` : null,
                      c.reservationId ? `予約 ${c.reservationId}` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ') || '詳細なし'}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

function formatWhen(iso: string): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return new Intl.DateTimeFormat('ja-JP', {
    timeZone: 'Asia/Tokyo',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}
