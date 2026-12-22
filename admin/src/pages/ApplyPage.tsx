import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { createApplication } from '../api'
import { PublicChrome } from '../components/PublicChrome'

export function ApplyPage() {
  const [storeName, setStoreName] = useState('')
  const [contactName, setContactName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [address, setAddress] = useState('')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [doneId, setDoneId] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const nextAddress = address.trim()
      if (!nextAddress) {
        setError('店舗の住所を入力してください')
        return
      }
      const res = await createApplication({
        storeName: storeName.trim(),
        contactName: contactName.trim(),
        contactEmail: contactEmail.trim(),
        contactPhone: contactPhone.trim(),
        note: note.trim(),
        address: nextAddress,
      })
      setDoneId(res.applicationId)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'failed'
      setError(
        msg === 'invalid_email'
          ? 'メールアドレスの形式を確認してください'
          : msg === 'missing_fields'
            ? '必須項目を入力してください'
            : msg === 'api_unreachable'
              ? '申し込み先に接続できませんでした。画面を再読み込みして、もう一度お試しください'
              : '申し込みを送れませんでした。時間をおいてもう一度お試しください',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PublicChrome>
      <section className="pub-hero">
        <p className="pub-kicker">Apply</p>
        <h1>よやく台帳を無料で申し込む</h1>
        <p>店舗名・担当者・メール・店舗の電話番号と住所を送るだけで申し込めます。カード登録は不要です。</p>
      </section>

      <main className="pub-main">
        <aside className="pub-side">
          <ul className="pub-facts">
            <li>
              <span>基本料</span>
              <b>3,000円／月（税別）</b>
            </li>
            <li>
              <span>通話</span>
              <b>50円／分（税別）</b>
            </li>
            <li>
              <span>初期費用</span>
              <b>0円</b>
            </li>
            <li>
              <span>申し込み時のカード</span>
              <b>不要</b>
            </li>
          </ul>
          <ol className="pub-steps">
            <li>
              <span>1</span>フォームを送る
            </li>
            <li>
              <span>2</span>運営が確認して承認する
            </li>
            <li>
              <span>3</span>メールでログインして使い始める
            </li>
          </ol>
        </aside>

        {doneId ? (
          <div className="pub-card" role="status">
            <h2>受け付けました</h2>
            <p>承認後、登録したメールアドレスでログインできます。</p>
            <p className="pub-id">
              受付番号 <strong>{doneId}</strong>
            </p>
            <Link to="/" className="pub-submit">
              トップへ戻る
            </Link>
          </div>
        ) : (
          <form className="pub-card" onSubmit={onSubmit}>
            <h2>必要事項の入力</h2>
            {error ? <div className="alert alert-error">{error}</div> : null}

            <div className="field">
              <label htmlFor="storeName">店舗名</label>
              <input
                id="storeName"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                required
                placeholder="食堂さくら"
              />
            </div>
            <div className="field">
              <label htmlFor="contactName">担当者名</label>
              <input
                id="contactName"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="contactEmail">メールアドレス</label>
              <input
                id="contactEmail"
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
            <div className="field">
              <label htmlFor="contactPhone">店舗の電話番号</label>
              <input
                id="contactPhone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                required
                autoComplete="tel"
                placeholder="03-1234-5678"
              />
            </div>
            <div className="field">
              <label htmlFor="address">店舗の住所</label>
              <input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                placeholder="東京都千代田区丸の内1-1"
                autoComplete="street-address"
              />
            </div>
            <div className="field">
              <label htmlFor="note">補足（任意）</label>
              <textarea
                id="note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="席数、営業時間など"
              />
            </div>

            <button type="submit" className="pub-submit" disabled={submitting}>
              {submitting ? '送信中…' : '無料で申し込む'}
            </button>
            <p className="pub-note">送るだけでは、料金はかかりません。基本料 3,000円／月＋通話 50円／分（税別）。</p>
          </form>
        )}
      </main>
    </PublicChrome>
  )
}
