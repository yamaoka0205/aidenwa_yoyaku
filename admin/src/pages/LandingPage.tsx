import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

/**
 * Apple Design Resources の Product Bezel（MacBook Pro M5 14" Space Black）。
 * 画面は透過。中身は後から差し替え。
 */
function MacbookMockup({ className = '' }: { className?: string }) {
  return (
    <div className={`st-macbook ${className}`.trim()} aria-hidden>
      <div className="st-macbook-screen" />
      <img
        className="st-macbook-frame"
        src="/lp/macbook-pro-14-space-black.png"
        width={1600}
        height={1052}
        alt=""
        decoding="async"
      />
    </div>
  )
}

function SectionLabel({ children }: { children: string }) {
  return (
    <p className="st-label">
      <span className="st-label-dot" aria-hidden />
      {children}
    </p>
  )
}

export function LandingPage() {
  const [floatOpen, setFloatOpen] = useState(false)
  const [floatGone, setFloatGone] = useState(false)

  useEffect(() => {
    const t = window.setTimeout(() => setFloatOpen(true), 2800)
    return () => window.clearTimeout(t)
  }, [])

  return (
    <div className="st">
      <div className="st-stack">
        {/* —— Hero（Studio.Business 型） —— */}
        <section className="st-hero st-plate">
          <header className="st-header">
            <div className="st-header-inner">
              <div className="st-brand">
                <Link to="/" className="st-logo">
                  よやく台帳
                </Link>
                <span className="st-brand-sep" aria-hidden />
                <span className="st-brand-sub">飲食店向け 予約・電話管理</span>
              </div>
              <nav className="st-nav">
                <a href="#issue">課題</a>
                <a href="#features">機能</a>
                <a href="#pricing">料金</a>
                <a href="#faq">よくある質問</a>
                <Link to="/login">ログイン</Link>
                <Link to="/apply" className="st-nav-cta">
                  無料で申し込む
                </Link>
              </nav>
            </div>
          </header>

          <div className="st-hero-inner">
            <div className="st-hero-copy">
              <h1>
                電話の予約を、
                <br />
                台帳にそのまま。
              </h1>
              <ul className="st-checks">
                <li>ピークの着信でホールが手薄になる</li>
                <li>紙・Excelへの転記でミスが起きる</li>
              </ul>
              <p className="st-hero-lead">
                「予約を受けたいけど、台帳が追いつかない」を、よやく台帳がつなぎます。
              </p>
              <Link to="/apply" className="st-cta-light">
                無料で申し込む
              </Link>
              <a href="#pricing" className="st-text-link">
                料金を見る
                <span className="st-text-link-arrow" aria-hidden>
                  →
                </span>
              </a>
            </div>
            <div className="st-hero-visual">
              <MacbookMockup className="is-hero" />
            </div>
          </div>
        </section>

        {/* —— 数字＋導入イメージカード —— */}
        <section className="st-plate st-stats" aria-label="料金の目安">
          <div className="st-inner st-stats-inner">
            <p>
              初期費用 <strong>0</strong> 円、基本料 <strong>3,000</strong> 円／月、通話{' '}
              <strong>50</strong> 円／分（税別）
            </p>
            <div className="st-case-grid">
              <article className="st-case">
                <div className="st-case-top">
                  <p className="st-case-eyebrow">導入後の変化</p>
                  <h3>
                    ピークの電話を
                    <br />
                    <em>台帳へ直結</em>
                  </h3>
                </div>
                <div className="st-case-bottom">
                  <p>電話予約の取り込み</p>
                </div>
              </article>
              <article className="st-case">
                <div className="st-case-top">
                  <p className="st-case-eyebrow">導入後の変化</p>
                  <h3>
                    紙・Excelの転記を
                    <br />
                    <em>やめる</em>
                  </h3>
                </div>
                <div className="st-case-bottom">
                  <p>同じ一覧で管理</p>
                </div>
              </article>
              <article className="st-case">
                <div className="st-case-top">
                  <p className="st-case-eyebrow">導入後の変化</p>
                  <h3>
                    交代しても
                    <br />
                    <em>今夜の席</em>がわかる
                  </h3>
                </div>
                <div className="st-case-bottom">
                  <p>タイムライン台帳</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* —— Issue → Solution（1枚の板） —— */}
        <section className="st-plate st-issue" id="issue">
          <div className="st-inner st-issue-inner">
            <SectionLabel>Issue</SectionLabel>
            <h2>
              予約の電話は来るのに、
              <br />
              紙とExcelがボトルネックになる
              <br />
              ケースがあります
            </h2>
            <div className="st-issue-grid">
              <article>
                <div className="st-issue-icon" aria-hidden />
                <p>
                  ピークの電話で
                  <br />
                  ホールが手薄になる
                </p>
              </article>
              <article>
                <div className="st-issue-icon" aria-hidden />
                <p>
                  紙・Excelへの転記で
                  <br />
                  ミスや二重予約が起きる
                </p>
              </article>
              <article>
                <div className="st-issue-icon" aria-hidden />
                <p>
                  シフト交代で
                  <br />
                  今夜の席が引き継がれない
                </p>
              </article>
            </div>
          </div>

          <div className="st-solution" id="solution">
            <SectionLabel>Solution</SectionLabel>
            <h2>
              よやく台帳なら事業の予約を
              <br />
              電話から台帳までスムーズに
            </h2>
            <p className="st-solution-lead">
              <em>新しく取りたい</em> ／ <em>いまの紙を変えたい</em>
              <br />
              といった、日々の予約まわりの要望にお応えします。
            </p>
            <Link to="/apply" className="st-cta-light is-on-blue">
              無料で申し込む
            </Link>
          </div>
        </section>

        {/* —— Benefit —— */}
        <section className="st-plate st-benefit" id="features">
          <div className="st-inner st-benefit-row">
            <div className="st-benefit-visual is-empty" aria-hidden>
              <span>画面イメージ（差し替え予定）</span>
            </div>
            <div className="st-benefit-copy">
              <SectionLabel>Benefit 01</SectionLabel>
              <h2>
                ピークでも、
                <br />
                <em>台帳に残る</em>
              </h2>
              <p>
                電話で聞いた人数・時刻・お名前を、転記せずタイムラインの一行に。ホール接客に戻れる時間をつくります。
              </p>
              <ul className="st-chips">
                <li>電話予約の取り込み</li>
                <li>二重予約リスクの低減</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="st-plate st-benefit">
          <div className="st-inner st-benefit-row is-reverse">
            <div className="st-benefit-copy">
              <SectionLabel>Benefit 02</SectionLabel>
              <h2>
                開いた瞬間、
                <br />
                <em>今夜の席</em>がわかる
              </h2>
              <p>
                卓×時間のグリッドに予約バーが並びます。来店前と着席を塗り分け、紙台帳から移っても迷いません。
              </p>
              <ul className="st-chips">
                <li>タイムライン台帳</li>
                <li>交代の引き継ぎが簡単</li>
              </ul>
            </div>
            <div className="st-benefit-visual is-empty" aria-hidden>
              <span>画面イメージ（差し替え予定）</span>
            </div>
          </div>
        </section>

        {/* —— Feature —— */}
        <section className="st-plate st-feature">
          <div className="st-inner">
            <SectionLabel>Feature</SectionLabel>
            <h2>主な機能</h2>
            <div className="st-feature-grid">
              <article>
                <h3>タイムライン台帳</h3>
                <p>卓と時間軸で今夜の予約を一目で把握</p>
              </article>
              <article>
                <h3>電話予約の取り込み</h3>
                <p>AI電話受付の内容を同じ一覧へ</p>
              </article>
              <article>
                <h3>手動予約</h3>
                <p>店頭・電話以外の予約も同じ台帳に</p>
              </article>
              <article>
                <h3>店舗設定</h3>
                <p>営業時間・席・標準利用時間・FAQ</p>
              </article>
              <article>
                <h3>空席判定</h3>
                <p>AI予約枠と当日客用席を分けて判定</p>
              </article>
              <article>
                <h3>申し込み承認</h3>
                <p>店舗セルフ申し込み後に運営者が承認</p>
              </article>
            </div>
          </div>
        </section>

        {/* —— Flow —— */}
        <section className="st-plate st-flow" id="flow">
          <div className="st-inner">
            <SectionLabel>Flow</SectionLabel>
            <h2>導入までのステップ</h2>
            <ol className="st-steps">
              <li>
                <span>STEP 1</span>
                <strong>フォーム入力</strong>
                <p>店舗名・担当者・メールを送信。カード登録は不要です。</p>
              </li>
              <li>
                <span>STEP 2</span>
                <strong>運営者の承認</strong>
                <p>内容確認後、アカウントを発行します。</p>
              </li>
              <li>
                <span>STEP 3</span>
                <strong>利用開始</strong>
                <p>登録メールでログインし、台帳を使い始められます。</p>
              </li>
            </ol>
          </div>
        </section>

        {/* —— Plan —— */}
        <section className="st-plate st-plan" id="pricing">
          <div className="st-inner">
            <SectionLabel>Plan</SectionLabel>
            <h2>
              シンプルな料金で、
              <br />
              まずは台帳から始められます
            </h2>
            <div className="st-plan-grid">
              <article>
                <p className="st-plan-tag">
                  <b>基本</b>利用におすすめ
                </p>
                <h3>Basic</h3>
                <p className="st-plan-price">
                  <span>¥</span>
                  <strong>3,000</strong>
                  <em>／月（税別）</em>
                </p>
                <ul>
                  <li>予約台帳・手入力予約</li>
                  <li>店舗設定（席・営業時間）</li>
                  <li>電話予約の一覧表示</li>
                </ul>
                <Link to="/apply" className="st-cta-blue">
                  無料で申し込む
                </Link>
              </article>
              <article>
                <p className="st-plan-tag">
                  <b>通話</b>がある月のみ
                </p>
                <h3>Call</h3>
                <p className="st-plan-price">
                  <span>¥</span>
                  <strong>50</strong>
                  <em>／分（税別）</em>
                </p>
                <ul>
                  <li>電話応対の通話時間</li>
                  <li>1分未満は1分として計算</li>
                  <li>通話のない月は発生しません</li>
                </ul>
                <a href="#faq" className="st-cta-blue is-ghost">
                  よくある質問へ
                </a>
              </article>
            </div>
            <p className="st-plan-note">
              例）月の通話が合計40分の場合：基本料3,000円 + 通話2,000円 = 5,000円（税別）
            </p>
          </div>
        </section>

        {/* —— FAQ —— */}
        <section className="st-plate st-faq" id="faq">
          <div className="st-inner st-faq-inner">
            <div className="st-faq-head">
              <SectionLabel>Q&A</SectionLabel>
              <h2>よくあるご質問</h2>
            </div>
            <div className="st-faq-list">
              <details open>
                <summary>
                  <span>Q.</span>
                  申し込み後、すぐに使えますか？
                </summary>
                <p>運営者の承認後、登録メールでログインできます。承認は内容確認後に行います。</p>
              </details>
              <details>
                <summary>
                  <span>Q.</span>
                  料金はどうなりますか？
                </summary>
                <p>
                  基本利用料3,000円／月（税別）に加え、電話応対の通話は50円／分（税別）です。初期費用はありません。
                </p>
              </details>
              <details>
                <summary>
                  <span>Q.</span>
                  申し込み時にクレジットカードは必要ですか？
                </summary>
                <p>不要です。カード登録なしで申し込めます。請求方法は利用開始時にご案内します。</p>
              </details>
              <details>
                <summary>
                  <span>Q.</span>
                  電話予約と手入力は別画面ですか？
                </summary>
                <p>同じ台帳一覧に並びます。電話経由はバッジで判別できます。</p>
              </details>
            </div>
          </div>
        </section>

        {/* —— Footer —— */}
        <footer className="st-plate st-footer">
          <div className="st-inner st-footer-top">
            <p>よやく台帳 — 飲食店向け 予約・電話管理</p>
            <div className="st-footer-actions">
              <Link to="/login" className="st-cta-outline">
                店舗ログイン →
              </Link>
              <Link to="/apply" className="st-cta-blue">
                無料で申し込む
              </Link>
            </div>
          </div>
          <div className="st-inner st-footer-bottom">
            <nav>
              <a href="#issue">課題</a>
              <a href="#features">機能</a>
              <a href="#pricing">料金</a>
              <a href="#faq">よくある質問</a>
              <Link to="/operator/login">運営</Link>
            </nav>
            <p className="st-wordmark">よやく台帳</p>
          </div>
        </footer>
      </div>

      {!floatGone ? (
        <aside className={`st-float${floatOpen ? ' is-open' : ''}`} aria-label="申し込み案内">
          <button type="button" className="st-float-close" onClick={() => setFloatGone(true)} aria-label="閉じる">
            −
          </button>
          <div className="st-float-thumb" aria-hidden />
          <div className="st-float-body">
            <p>
              初期費用0円で、
              <br />
              <em>今夜の台帳</em>をはじめられます
            </p>
            <Link to="/apply" className="st-cta-blue is-small">
              無料で申し込む
            </Link>
          </div>
        </aside>
      ) : null}
    </div>
  )
}
