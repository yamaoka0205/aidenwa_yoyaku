import { useEffect } from 'react'

/** Studio.Business 実測モック（public/lp/index.html）へ誘導 */
export function LandingPage() {
  useEffect(() => {
    window.location.replace('/lp/index.html')
  }, [])

  return (
    <div className="login-page">
      <div className="login-card">読み込み中…</div>
    </div>
  )
}
