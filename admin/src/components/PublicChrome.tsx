import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Props = {
  children: ReactNode
}

/** LP と同じヘッダー。申し込み・ログインで共通。ナビは1ページLPのアンカーへ。 */
export function PublicChrome({ children }: Props) {
  return (
    <div className="pub">
      <header className="pub-hdr">
        <a href="/lp/index.html#top" className="pub-brand">
          <strong>よやく台帳</strong>
          <i aria-hidden />
          <span>飲食店向け 予約・電話管理</span>
        </a>
        <nav className="pub-nav" aria-label="サイトメニュー">
          <a href="/lp/index.html#feature">機能</a>
          <a href="/lp/index.html#plan">料金</a>
          <a href="/lp/index.html#faq">よくある質問</a>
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
