import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Props = {
  children: ReactNode
}

/** LP（Studio.Business）と同じヘッダー。申し込み・ログインで共通。 */
export function PublicChrome({ children }: Props) {
  return (
    <div className="pub">
      <header className="pub-hdr">
        <Link to="/" className="pub-brand">
          <strong>よやく台帳</strong>
          <i aria-hidden />
          <span>飲食店向け 予約・電話管理</span>
        </Link>
        <nav className="pub-nav" aria-label="サイトメニュー">
          <Link to="/lp/feature.html">機能</Link>
          <Link to="/lp/plan.html">料金</Link>
          <Link to="/lp/faq.html">よくある質問</Link>
          <Link to="/login">ログイン</Link>
          <Link className="pub-cta" to="/apply">
            無料で申し込む
          </Link>
        </nav>
      </header>
      {children}
    </div>
  )
}
