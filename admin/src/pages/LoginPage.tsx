import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { PublicChrome } from '../components/PublicChrome'

export function LoginPage() {
  const { session, loading, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!loading && session?.role === 'operator') return <Navigate to="/operator" replace />
  if (!loading && session) return <Navigate to="/app" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await login(email.trim(), password)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'login_failed'
      setError(
        msg === 'invalid_credentials'
          ? 'メールまたはパスワードが違います'
          : msg === 'no_membership'
            ? 'このアカウントに店舗が割り当てられていません'
            : 'ログインできませんでした。もう一度お試しください',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PublicChrome>
      <section className="pub-hero pub-hero--short">
        <p className="pub-kicker">Login</p>
        <h1>店舗ログイン</h1>
        <p>予約台帳とお店の設定を見るには、ログインしてください。</p>
      </section>
      <main className="pub-main pub-main--single">
        <form className="pub-card" onSubmit={onSubmit}>
          {error ? <div className="alert alert-error">{error}</div> : null}
          <div className="field">
            <label htmlFor="email">メールアドレス</label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="password">パスワード</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="pub-submit" disabled={submitting || loading}>
            {submitting ? '確認中…' : 'ログイン'}
          </button>
          <p className="pub-note">
            <Link to="/apply">店舗を申し込む</Link>
            {' · '}
            <Link to="/">紹介ページ</Link>
          </p>
        </form>
      </main>
    </PublicChrome>
  )
}
