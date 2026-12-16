import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { createApplication } from '../api'
import { PublicChrome } from '../components/PublicChrome'
import { PinMap, geocodeAddress, reverseGeocode, type LatLng } from '../components/PinMap'

export function ApplyPage() {
  const [storeName, setStoreName] = useState('')
  const [contactName, setContactName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [address, setAddress] = useState('')
  const [pin, setPin] = useState<LatLng | null>(null)
  const [focusKey, setFocusKey] = useState('')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [doneId, setDoneId] = useState<string | null>(null)

  async function placeFromAddress() {
    const query = address.trim()
    if (!query) {
      setError('先に住所を入力してください')
      return
    }
    setLocating(true)
    setError(null)
    try {
      const hit = await geocodeAddress(query)
      if (!hit) {
        setError('住所から位置を特定できませんでした。地図を動かしてピンを刺してください')
        return
      }
      setPin(hit)
      setFocusKey(`${hit.lat.toFixed(5)},${hit.lng.toFixed(5)}`)
    } catch {
      setError('地図の検索に失敗しました。地図を動かしてピンを刺してください')
    } finally {
      setLocating(false)
    }
  }

  function placeFromHere() {
    if (!navigator.geolocation) {
      setError('このブラウザでは現在地を取れません')
      return
    }
    setLocating(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const here = { lat: pos.coords.latitude, lng: pos.coords.longitude }
        setPin(here)
        setFocusKey(`${here.lat.toFixed(5)},${here.lng.toFixed(5)}`)
        setLocating(false)
      },
      () => {
        setError('現在地を取得できませんでした。住所を入力するか、地図でピンを刺してください')
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      let nextAddress = address.trim()
      let nextPin = pin
      if (!nextAddress && !nextPin) {
        setError('住所を書くか、地図でピンを刺してください')
        return
      }
      if (nextAddress && !nextPin) {
        try {
          nextPin = await geocodeAddress(nextAddress)
          if (nextPin) {
            setPin(nextPin)
            setFocusKey(`${nextPin.lat.toFixed(5)},${nextPin.lng.toFixed(5)}`)
          }
        } catch {
          nextPin = null
        }
      }
      if (!nextAddress && nextPin) {
        try {
          nextAddress = (await reverseGeocode(nextPin)) || ''
          if (nextAddress) setAddress(nextAddress)
        } catch {
          nextAddress = ''
        }
      }
      const res = await createApplication({
        storeName: storeName.trim(),
        contactName: contactName.trim(),
        contactEmail: contactEmail.trim(),
        contactPhone: contactPhone.trim(),
        note: note.trim(),
        address: nextAddress,
        latitude: nextPin ? nextPin.lat.toFixed(6) : '',
        longitude: nextPin ? nextPin.lng.toFixed(6) : '',
      })
      setDoneId(res.applicationId)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'failed'
      setError(
        msg === 'invalid_email'
          ? 'メールアドレスの形式を確認してください'
          : msg === 'missing_fields'
            ? '必須項目を入力してください'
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
        <p>店舗の場所は、住所を書くか、地図でピンを刺すかのどちらかで指定できます。</p>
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
              <label htmlFor="contactPhone">電話番号（任意）</label>
              <input
                id="contactPhone"
                type="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                autoComplete="tel"
              />
            </div>
            <div className="field">
              <label htmlFor="address">店舗の住所</label>
              <input
                id="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="東京都千代田区丸の内1-1"
                autoComplete="street-address"
              />
              <div className="pub-loc">
                <button type="button" onClick={() => void placeFromAddress()} disabled={locating}>
                  {locating ? '検索中…' : '住所からピンを合わせる'}
                </button>
                <button type="button" onClick={placeFromHere} disabled={locating}>
                  現在地
                </button>
              </div>
            </div>
            <div className="field">
              <label>地図でピンを刺す</label>
              <PinMap pin={pin} focusKey={focusKey} onPin={setPin} />
              <p className="pub-map-note">
                {pin
                  ? `ピン: ${pin.lat.toFixed(5)}, ${pin.lng.toFixed(5)}。ドラッグで地図を動かし、クリックで刺し直せます。`
                  : '住所が分からないときは、地図を動かして店の場所をクリックしてください。'}
              </p>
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
