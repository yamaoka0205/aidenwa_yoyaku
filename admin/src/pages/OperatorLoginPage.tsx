import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { PublicChrome } from '../components/PublicChrome'

export function OperatorLoginPage() {
  const { session, loading, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!loading && session?.role === 'operator') {
    return <Navigate to="/operator" replace />
  }
  if (!loading && session && session.role !== 'operator') {
    return <Navigate to="/app" replace />
  }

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
            ? '運営者アカウントではありません'
            : 'ログインできませんでした',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PublicChrome>
      <section className="pub-hero pub-hero--short">
        <p className="pub-kicker">Operator</p>
        <h1>運営ログイン</h1>
        <p>店舗申し込みの承認と却下を行います。</p>
      </section>
      <main className="pub-main pub-main--single">
        <form className="pub-card" onSubmit={onSubmit}>
          {error ? <div className="alert alert-error">{error}</div> : null}
          <div className="field">
            <label htmlFor="op-email">メールアドレス</label>
            <input
              id="op-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="op-password">パスワード</label>
            <input
              id="op-password"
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
            <Link to="/">紹介ページ</Link>
          </p>
        </form>
      </main>
    </PublicChrome>
  )
}
