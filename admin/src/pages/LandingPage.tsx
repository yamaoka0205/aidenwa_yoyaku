import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'

const LP_STYLES = ['/lp/common.css', '/lp/mobile.css'] as const

/** LP（旧 public/lp/index.html）を React で描画。スタイルは /lp/*.css をマウント時のみ読み込む */
export function LandingPage() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const links = LP_STYLES.map((href) => {
      const el = document.createElement('link')
      el.rel = 'stylesheet'
      el.href = href
      el.dataset.lpStyle = '1'
      document.head.appendChild(el)
      return el
    })
    document.documentElement.dataset.lp = '1'
    document.body.dataset.lp = '1'
    return () => {
      links.forEach((el) => el.remove())
      delete document.documentElement.dataset.lp
      delete document.body.dataset.lp
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    const onScroll = () => {
      const hdr = rootRef.current?.querySelector('.hdr')
      hdr?.classList.toggle('is-solid', window.scrollY > 40)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    function scrollToHash() {
      const id = window.location.hash.replace(/^#/, '')
      if (!id) return
      const el = document.getElementById(id)
      if (!el) return
      const top = el.getBoundingClientRect().top + window.scrollY - 72
      window.scrollTo({ top, behavior: 'smooth' })
    }
    const t = window.setTimeout(scrollToHash, 50)
    window.addEventListener('hashchange', scrollToHash)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('hashchange', scrollToHash)
    }
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
  }, [menuOpen])

  function onRootClick(e: MouseEvent) {
    const t = e.target as HTMLElement
    if (t.closest('.tg__btn')) {
      const btn = t.closest('.tg__btn') as HTMLButtonElement
      const wrap = btn.parentElement
      if (!wrap) return
      const open = wrap.classList.toggle('open')
      btn.setAttribute('aria-expanded', open ? 'true' : 'false')
      return
    }
    if (t.closest('[data-menu-close]')) {
      setMenuOpen(false)
      return
    }
    const a = t.closest('a[href^="#"]') as HTMLAnchorElement | null
    if (a) {
      const id = a.getAttribute('href')?.slice(1)
      if (!id) return
      const el = document.getElementById(id)
      if (!el) return
      e.preventDefault()
      const top = el.getBoundingClientRect().top + window.scrollY - 72
      window.scrollTo({ top, behavior: 'smooth' })
      history.pushState(null, '', `#${id}`)
      setMenuOpen(false)
    }
  }

  return (
    <div ref={rootRef} className="lp-react-root" onClick={onRootClick}>
      <div className="page">
      <header className="hdr">
        <a className="hdr__brand" href="#top"><strong className="hdr__logo">よやく台帳</strong><img className="hdr__sep" src="/lp/assets/img/s-1x10_b6d69c0a-38d9-45d9-a023-27db18fdf08e.svg" width="1" height="10" alt="" /><span>飲食店向け 予約・電話管理</span></a>
        <nav className="hdr__nav"><ul>
          <li><a href="#issue">課題</a></li>
          <li><a href="#feature">機能</a></li>
          <li><a href="#plan">料金</a></li>
          <li><a href="#faq">よくある質問</a></li>
          <li><a href="/login">ログイン</a></li>
        </ul><a className="hdr__btn" href="/apply">無料で申し込む</a></nav>
        <button
          className="burger"
          type="button"
          aria-label="メニューを開く"
          aria-controls="mobileMenu"
          aria-expanded={menuOpen}
          onClick={(e) => {
            e.stopPropagation()
            setMenuOpen((v) => !v)
          }}
        >
          <i />
          <i />
        </button>
</header>
<div className={`menu${menuOpen ? ' open' : ''}`} id="mobileMenu" hidden={!menuOpen}>
        <div className="menu__ov" data-menu-close></div>
        <div className="menu__panel" role="dialog" aria-modal={true} aria-label="メニュー">
          <button className="menu__close" type="button" aria-label="メニューを閉じる" data-menu-close><i /><i /></button>
          <ul className="mnav">
            <li><a href="#issue" data-menu-close>課題</a></li>
            <li><a href="#feature" data-menu-close>機能</a></li>
            <li><a href="#plan" data-menu-close>料金</a></li>
            <li><a href="#faq" data-menu-close>よくある質問</a></li>
            <li><a href="/login" data-menu-close>ログイン</a></li>
            <li><a href="/apply" data-menu-close>無料で申し込む</a></li>
          </ul>
        </div>
      </div>
      <main id="top">

      <section className="hero">
        <div className="device" aria-hidden={false}>
          <div className="device__screen" id="heroScreen" aria-label="予約台帳画面">
            <img className="device__shot" src="/lp/assets/img/product/yoyaku-ledger-ui.jpg" alt="予約台帳の画面イメージ" />
          </div>
          <img className="device__frame" src="/lp/assets/img/apple/macbook-pro-14-silver.png" width="3860" height="2540" alt="MacBook Pro" />
        </div>
        <div className="hero__copy">
          <h1 className="hero__title">電話の予約を、<br />台帳にそのまま。</h1>
          <ul className="hero__list">
            <li><img src="/lp/assets/img/s-20x20_8d1a040b-ff12-4d49-bb5e-ef6e829e1394.svg" width="20" height="20" alt="" />接客中に電話へ出られず、予約を取りこぼす</li>
            <li><img src="/lp/assets/img/s-20x20_8d1a040b-ff12-4d49-bb5e-ef6e829e1394.svg" width="20" height="20" alt="" />紙やExcelへの転記で聞き間違い・記入漏れ</li>
          </ul>
          <p className="hero__lead">AIが電話を受け、空席を見て予約を確定。<br />同じ台帳に、自動で並びます。</p>
          <div className="hero__ctas">
            <a className="cta-doc" href="/apply"><img className="cta-doc__thumb" src="/lp/assets/img/product/cta-thumb.png" width="128" height="64" alt="" /><span className="cta-doc__label">無料で申し込む</span><span className="dl "><img className="dl__a" src="/lp/assets/img/s-11x13_0e4be4fb-c803-4a7c-920f-e507d8e04383.svg" alt="" /><img className="dl__b" src="/lp/assets/img/s-12x2_ce19c7e1-ca67-4206-a98d-e0d2bd35c4d7.svg" alt="" /></span></a>
            <a className="hero__consult" href="#plan"><span>料金を見る</span><span className="circ circ--white"><span className="circ__in"><img src="/lp/assets/img/s-24x24_c9295b37-ff4f-4ed8-abf7-ea87f257ea2d.svg" alt="" /><img src="/lp/assets/img/s-24x24_c9295b37-ff4f-4ed8-abf7-ea87f257ea2d.svg" alt="" /></span></span></a>
          </div>
          <div className="hero__badge-card">
            <p className="k">料金の目安（税別）</p>
            <p className="v">基本 3,000円／月 ＋ 通話 50円／分<br />初期費用 0円・申し込み時カード不要</p>
          </div>
        </div>
      </section>

      <section className="panel stats stats--slim" id="case">
        <h2 className="stats__h"><span className="s">予約管理はまだ紙や表計算。</span><span className="b">電話</span><span className="s">と</span><span className="b">台帳</span><span className="s">を、ひとつに。</span></h2>
        <ul className="flow">
          <li><span className="flow__n">01</span><h3>AIが電話で予約を受ける</h3><p>人数・日時・名前を聞き取り、空席と照合して確定します。答えられない内容は人間へ引き継ぎます。</p></li>
          <li><span className="flow__n">02</span><h3>台帳に自動で並ぶ</h3><p>電話で取った予約も、手で入れた予約も、同じタイムラインに並びます。</p></li>
          <li><span className="flow__n">03</span><h3>今日の席が一目でわかる</h3><p>卓ごとの予約状況と「今」の位置がわかるので、忙しい時間帯でも迷いません。</p></li>
        </ul>
      </section>

      <section className="panel dark" id="issue">
        <div className="dark__bg"></div>
        <div className="head head--dark"><div className="lbl "><img src="/lp/assets/img/s-20x20_8291bfeb-806c-445d-aeb8-018c1dc525ff.svg" width="20" height="20" alt="" /><span>Issue</span></div><h2 className="h-issue">少人数の現場ほど、<br />電話と台帳が<br />ボトルネックになります</h2></div>
        <ul className="issues">
          <li><div className="issues__ic" style={{backgroundImage: "url(/lp/assets/img/product/issue-miss.png)"}}></div><h3>接客・調理中に電話へ出られず<br />予約や問い合わせを取りこぼす</h3></li>
          <li><div className="issues__ic" style={{backgroundImage: "url(/lp/assets/img/product/issue-paper.png)"}}></div><h3>紙やExcelへの転記で<br />聞き間違い・記入漏れが起きる</h3></li>
          <li><div className="issues__ic" style={{backgroundImage: "url(/lp/assets/img/product/issue-system.png)"}}></div><h3>予約システムは難しそうで<br />まだ入れていない</h3></li>
        </ul>
        <div className="head head--dark sol-head"><div className="lbl "><img src="/lp/assets/img/s-20x20_8291bfeb-806c-445d-aeb8-018c1dc525ff.svg" width="20" height="20" alt="" /><span>Solution</span></div><h2 className="h-sol">よやく台帳なら、<br /><span className="nw">電話受付と予約管理が</span><span className="nw">最初から一体</span></h2></div>
        <div className="sol-circle" aria-label="よやく台帳の解決イメージ">
          <div className="sol-marquee"><div className="sol-marquee__track"><img src="/lp/assets/img/s-3410x116_f24dc9d8-ba07-4dc2-acf3-ef5009a62479.svg" width="3430" height="117" alt="" /><img src="/lp/assets/img/s-3410x116_f24dc9d8-ba07-4dc2-acf3-ef5009a62479.svg" width="3430" height="117" alt="" /></div></div>
          <img className="sol-glass" src="/lp/assets/img/solution-circle-glass.webp" alt="" />
          <img className="sol-rings" src="/lp/assets/img/s-1708x1708_89c1102d-684a-4add-bd5a-48f4be4bc7cf.svg" alt="" />
          <div className="sol-hub"><span className="sol-hub__brand">よやく台帳</span><span className="sol-hub__sub">電話 × 台帳</span></div>
          <ul className="sol-orbit">
            <li style={{ ["--i" as string]: 0 } as CSSProperties}><img src="/lp/assets/img/product/sol-ai.svg" width="120" height="120" alt="" /><span>AI電話受付</span></li>
            <li style={{ ["--i" as string]: 1 } as CSSProperties}><img src="/lp/assets/img/product/sol-seat.svg" width="120" height="120" alt="" /><span>空席判定</span></li>
            <li style={{ ["--i" as string]: 2 } as CSSProperties}><img src="/lp/assets/img/product/sol-ledger.svg" width="120" height="120" alt="" /><span>予約台帳</span></li>
            <li style={{ ["--i" as string]: 3 } as CSSProperties}><img src="/lp/assets/img/product/sol-manual.svg" width="120" height="120" alt="" /><span>手動登録</span></li>
            <li style={{ ["--i" as string]: 4 } as CSSProperties}><img src="/lp/assets/img/product/sol-table.svg" width="120" height="120" alt="" /><span>席・AI枠</span></li>
            <li style={{ ["--i" as string]: 5 } as CSSProperties}><img src="/lp/assets/img/product/sol-faq.svg" width="120" height="120" alt="" /><span>FAQ応答</span></li>
            <li style={{ ["--i" as string]: 6 } as CSSProperties}><img src="/lp/assets/img/product/sol-transfer.svg" width="120" height="120" alt="" /><span>人間へ転送</span></li>
            <li style={{ ["--i" as string]: 7 } as CSSProperties}><img src="/lp/assets/img/product/sol-settings.svg" width="120" height="120" alt="" /><span>店舗設定</span></li>
          </ul>
        </div>
        <div className="sol-copy">
          <div className="sol-copy__row"><p>電話を逃さない</p><i className="slash"></i><p>転記しない</p></div>
          <h2>初めての予約デジタル化に、必要なことだけ</h2>
          <a className="cta-doc cta-doc--sol" href="/apply"><img className="cta-doc__thumb" src="/lp/assets/img/product/cta-thumb.png" width="128" height="64" alt="" /><span className="chip3">かんたん</span><span className="cta-doc__label">無料で申し込む</span><span className="dl dl--sol"><img className="dl__a" src="/lp/assets/img/s-11x13_0e4be4fb-c803-4a7c-920f-e507d8e04383.svg" alt="" /><img className="dl__b" src="/lp/assets/img/s-12x2_ce19c7e1-ca67-4206-a98d-e0d2bd35c4d7.svg" alt="" /></span></a>
        </div>
      </section>

      <section className="panel benefit b1">
        <img className="mac-angle mac-angle--left" src="/lp/assets/img/mockup/benefit01-angled.png" width="1280" height="720" alt="AI電話受付の画面（斜めMacBook）" />
        <div className="benefit__txt">
          <div className="lbl"><img src="/lp/assets/img/s-20x20_8291bfeb-806c-445d-aeb8-018c1dc525ff.svg" width="20" height="20" alt="" /><span>Benefit<em>01</em></span></div>
          <h2><span className="l1">忙しいピークでも</span><span className="l2"><span className="hl">電話を逃さない</span></span></h2>
          <p>接客や調理の最中でも、AIが一次対応。<br />予約条件を満たせばその場で確定し、<br />判断できない内容だけ人間へ引き継ぎます。</p>
          <div className="chips"><span><i />AI電話受付</span><span><i />必要時は転送</span></div>
        </div>
      </section>

      <section className="panel benefit b2">
        <img className="mac-angle mac-angle--right" src="/lp/assets/img/mockup/benefit02-angled.png" width="1280" height="720" alt="予約台帳の画面（斜めMacBook）" />
        <div className="benefit__txt">
          <div className="lbl"><img src="/lp/assets/img/s-20x20_8291bfeb-806c-445d-aeb8-018c1dc525ff.svg" width="20" height="20" alt="" /><span>Benefit<em>02</em></span></div>
          <h2><span className="l1">紙やExcelから</span><span className="l2"><span className="hl">ひとつの台帳へ</span></span></h2>
          <p>電話予約と手動予約が同じ画面に並ぶので、<br />転記の手間と二重管理がなくなります。<br />初めて導入する店舗でも、設定は最小限。</p>
          <div className="chips"><span><i />タイムライン台帳</span><span><i />手動登録も同じ画面</span></div>
        </div>
      </section>

      <section className="panel pad feature" id="feature">
        <div className="head"><div className="lbl "><img src="/lp/assets/img/s-20x20_8291bfeb-806c-445d-aeb8-018c1dc525ff.svg" width="20" height="20" alt="" /><span>Feature</span></div><h2>主な機能</h2></div>
        <ul className="feat">
          <li className="feat__lg"><div className="feat__visual"><img src="/lp/assets/img/product/yoyaku-phone-ai-ui.jpg" width="1280" height="720" alt="AI電話受付の画面イメージ" /></div><div><h3>AI電話受付・予約</h3><p>人数→日付→時刻→名前の順に短く聞き取り。空席判定のあと復唱確認し、確定時だけ「承りました」と案内します。</p></div></li>
          <li className="feat__lg"><div className="feat__visual"><img src="/lp/assets/img/product/yoyaku-ledger-ui.jpg" width="1280" height="720" alt="予約台帳の画面イメージ" /></div><div><h3>予約台帳（タイムライン）</h3><p>日付・時間・卓ごとの予約を一覧表示。電話経由と手動登録を同じ台帳で管理できます。</p></div></li>
          <li className="feat__sm"><img src="/lp/assets/img/product/feat-manual.svg" width="48" height="48" alt="" /><div><h3>手動予約登録</h3><p>店頭や電話対応中でも、人数・時刻・名前の順にすぐ登録。</p></div></li>
          <li className="feat__sm"><img src="/lp/assets/img/product/feat-seat.svg" width="48" height="48" alt="" /><div><h3>席・AI予約枠</h3><p>卓単位で席構成を登録し、AIが使ってよい卓だけを開放。</p></div></li>
          <li className="feat__sm"><img src="/lp/assets/img/product/feat-hours.svg" width="48" height="48" alt="" /><div><h3>営業時間・滞在時間</h3><p>標準利用時間から終了時刻を計算し、重なりを防ぎます。</p></div></li>
          <li className="feat__sm"><img src="/lp/assets/img/product/feat-faq.svg" width="48" height="48" alt="" /><div><h3>店舗FAQ応答</h3><p>登録したFAQの範囲で問い合わせに回答。確信がない場合は回答しません。</p></div></li>
          <li className="feat__sm"><img src="/lp/assets/img/product/feat-apply.svg" width="48" height="48" alt="" /><div><h3>セルフ申し込み</h3><p>店舗がフォームから申請。運営承認後にログイン可能。</p></div></li>
          <li className="feat__sm"><img src="/lp/assets/img/product/feat-tenant.svg" width="48" height="48" alt="" /><div><h3>店舗ごとの分離</h3><p>設定・予約・通話は店舗単位で分離。他店のデータは見えません。</p></div></li>
        </ul>
      </section>

      <section className="panel pad story story--product" id="story">
        <div className="head"><div className="lbl "><img src="/lp/assets/img/s-20x20_8291bfeb-806c-445d-aeb8-018c1dc525ff.svg" width="20" height="20" alt="" /><span>Use Case</span></div>
          <h2>こんな店舗に向いています</h2>
          <p className="story__lead">予約システムはまだ入れていなくても大丈夫。電話と紙・Excelの運用から、そのまま始められます。</p>
        </div>
        <ul className="stories stories--fit">
          <li className="st-card">
            <span className="st-card__n">01</span>
            <p className="st-card__chip">個人経営・小規模店</p>
            <h3>紙の予約台帳から卒業したい</h3>
            <p>電話予約は受けているが、予約システムはまだ入れていない店舗。まずは電話と台帳をデジタル化したい場合に。</p>
          </li>
          <li className="st-card">
            <span className="st-card__n">02</span>
            <p className="st-card__chip">少人数運営</p>
            <h3>ピーク中の電話対応を減らしたい</h3>
            <p>接客・調理・電話を兼任している現場で、取りこぼしと転記ミスを減らしたい場合に。</p>
          </li>
          <li className="st-card">
            <span className="st-card__n">03</span>
            <p className="st-card__chip">店舗ごとに分けたい</p>
            <h3>複数店でもデータを混ぜたくない</h3>
            <p>設定・予約・通話は店舗単位で分離。他店の内容は見えず、店ごとの運用を保てます。</p>
          </li>
        </ul>
      </section>

      <section className="panel pad support support--product" id="support">
        <div className="head"><div className="lbl "><img src="/lp/assets/img/s-20x20_8291bfeb-806c-445d-aeb8-018c1dc525ff.svg" width="20" height="20" alt="" /><span>Start</span></div>
          <h2>使いはじめるまで、3ステップ</h2>
          <p className="story__lead">申し込み時のカード登録は不要。承認後にログインして、設定から始められます。</p>
        </div>
        <ol className="start-steps">
          <li>
            <span className="start-steps__n">01</span>
            <div>
              <h3>フォームを送る</h3>
              <p>店名・担当者・メールを入れるだけです。</p>
            </div>
          </li>
          <li>
            <span className="start-steps__n">02</span>
            <div>
              <h3>運営が承認する</h3>
              <p>内容を確認し、問題なければアカウントを発行します。</p>
            </div>
          </li>
          <li>
            <span className="start-steps__n">03</span>
            <div>
              <h3>メールでログイン</h3>
              <p>届いた情報で管理画面へ。営業時間・席・FAQを設定して開始できます。</p>
            </div>
          </li>
        </ol>
        <p className="start-note">導入後の設定や運用の質問は、<a href="/apply">お問い合わせ</a>からどうぞ。</p>
      </section>

      <section className="panel pad plan" id="plan">
        <div className="head"><div className="lbl "><img src="/lp/assets/img/s-20x20_8291bfeb-806c-445d-aeb8-018c1dc525ff.svg" width="20" height="20" alt="" /><span>Plan</span></div>
          <h2>料金は2つだけ</h2>
          <p className="plan__lead">毎月の支払いは <strong>基本料 ＋ 通話料</strong>。初期費用0円、申し込み時のカード登録も不要です（税別）。</p>
        </div>

        <div className="price-sum" aria-label="料金の仕組み">
          <div className="price-sum__eq">
            <div className="price-sum__part">
              <span className="price-sum__k">基本料</span>
              <span className="price-sum__v"><span className="num">¥3,000</span><small>/月</small></span>
              <span className="price-sum__s">店舗あたり・固定</span>
            </div>
            <span className="price-sum__op" aria-hidden={true}>＋</span>
            <div className="price-sum__part">
              <span className="price-sum__k">通話料</span>
              <span className="price-sum__v"><span className="num">¥50</span><small>/分</small></span>
              <span className="price-sum__s">使った分だけ</span>
            </div>
            <span className="price-sum__op price-sum__op--eq" aria-hidden={true}>＝</span>
            <div className="price-sum__part price-sum__part--total">
              <span className="price-sum__k">その月の請求</span>
              <span className="price-sum__v price-sum__v--sm">基本＋通話</span>
              <span className="price-sum__s">通話0分なら基本料のみ</span>
            </div>
          </div>
          <div className="price-ex">
            <p className="price-ex__h">目安例（税別）</p>
            <ul>
              <li><span>通話なし</span><strong className="num">¥3,000</strong><em>/月</em></li>
              <li><span>月60分（1日約2分）</span><strong className="num">¥6,000</strong><em>/月</em></li>
              <li><span>月120分（1日約4分）</span><strong className="num">¥9,000</strong><em>/月</em></li>
            </ul>
          </div>
        </div>

        <div className="plans plans--simple plans--breakdown">
          <div className="pl">
            <p className="pl__role">内訳 1</p>
            <h3>基本料</h3>
            <div className="pl__tag"><span>店舗あたり</span>の月額固定</div>
            <div className="pl__price"><span className="y">¥</span><span className="n num">3,000</span><span className="m">/月</span></div>
            <p className="pl__note">予約台帳・設定・管理画面を含む基本利用料です。</p>
            <div className="pl__grp"><p className="pl__gh">含まれるもの</p><ul>
              <li><img src="/lp/assets/img/s-32x32_webp_965166b8-94c4-4700-bc9a-8b0f5d47d81e.webp" width="16" height="16" alt="" /><span><span className="w6">予約台帳・手動登録</span></span></li>
              <li><img src="/lp/assets/img/s-32x32_webp_965166b8-94c4-4700-bc9a-8b0f5d47d81e.webp" width="16" height="16" alt="" /><span><span className="w6">席・営業時間・FAQ設定</span></span></li>
              <li><img src="/lp/assets/img/s-32x32_webp_965166b8-94c4-4700-bc9a-8b0f5d47d81e.webp" width="16" height="16" alt="" /><span><span className="w6">初期費用 0円</span></span></li>
            </ul></div>
          </div>
          <div className="pl">
            <p className="pl__role">内訳 2</p>
            <h3>通話料</h3>
            <div className="pl__tag"><span>使った分だけ</span>加算</div>
            <div className="pl__price"><span className="y">¥</span><span className="n num">50</span><span className="m">/分</span></div>
            <p className="pl__note">AI電話受付の従量課金。1分未満は1分。通話のない月は0円です。</p>
            <div className="pl__grp"><p className="pl__gh">ポイント</p><ul>
              <li><img src="/lp/assets/img/s-32x32_webp_965166b8-94c4-4700-bc9a-8b0f5d47d81e.webp" width="16" height="16" alt="" /><span><span className="w6">着信があった分だけ課金</span></span></li>
              <li><img src="/lp/assets/img/s-32x32_webp_965166b8-94c4-4700-bc9a-8b0f5d47d81e.webp" width="16" height="16" alt="" /><span><span className="w6">申し込み時カード不要</span></span></li>
              <li><img src="/lp/assets/img/s-32x32_webp_965166b8-94c4-4700-bc9a-8b0f5d47d81e.webp" width="16" height="16" alt="" /><span><span className="w6">税別・使った分だけ</span></span></li>
            </ul></div>
          </div>
        </div>
        <div className="plan__actions">
          <a className="btn-apply" href="/apply">無料で申し込む</a>
        </div>

        <div className="head head--tight" style={{marginTop: 64}}><div className="lbl"><img src="/lp/assets/img/s-20x20_8291bfeb-806c-445d-aeb8-018c1dc525ff.svg" width="20" height="20" alt="" /><span>Notes</span></div><h2>料金についての補足</h2></div>
        <div className="subgrid">
          <div className="subcard"><h3>表示はすべて税別</h3><p>基本料3,000円／月、通話50円／分は税別です。実際の請求タイミングは運用に合わせて案内します。</p></div>
          <div className="subcard"><h3>申し込みはカード不要</h3><p>フォーム送信後、運営が内容を確認して承認します。カード登録なしで申し込めます。</p></div>
          <div className="subcard"><h3>通話がない月</h3><p>通話料は使った分だけです。着信がない月の通話料は0円です。</p></div>
          <div className="subcard"><h3>まずは台帳から</h3><p>電話設定の前に、管理画面で席と営業時間を整えてから始められます。</p></div>
        </div>
      </section>

      <section className="panel pad faq-sec" id="faq">
        <div className="head"><div className="lbl"><img src="/lp/assets/img/s-20x20_8291bfeb-806c-445d-aeb8-018c1dc525ff.svg" width="20" height="20" alt="" /><span>Q&amp;A</span></div><h2>よくあるご質問</h2></div>
        <p className="faq-sec__lead">導入・料金・電話AIについて、よく聞かれることをまとめました。</p>
        <div className="faq-list">
          <div className="tg"><button type="button" className="tg__btn" aria-expanded={false}><span className="q">Q</span><span className="t">すぐ使えますか？</span><span className="tg__ic"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden={true}><path fill="currentColor" d="M12 8.6l-6 6 1.4 1.4 4.6-4.6 4.6 4.6 1.4-1.4z"/></svg></span></button><div className="tg__body"><div className="tg__inner"><p>運営が承認したあと、登録メールでログインできます。営業時間・席・FAQを設定すれば利用を開始できます。</p></div></div></div>
          <div className="tg"><button type="button" className="tg__btn" aria-expanded={false}><span className="q">Q</span><span className="t">クレジットカードは必要ですか？</span><span className="tg__ic"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden={true}><path fill="currentColor" d="M12 8.6l-6 6 1.4 1.4 4.6-4.6 4.6 4.6 1.4-1.4z"/></svg></span></button><div className="tg__body"><div className="tg__inner"><p>申し込みのときは不要です。店名・担当者・メールなどを送るだけで申し込めます。</p></div></div></div>
          <div className="tg"><button type="button" className="tg__btn" aria-expanded={false}><span className="q">Q</span><span className="t">どんな店舗向けですか？</span><span className="tg__ic"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden={true}><path fill="currentColor" d="M12 8.6l-6 6 1.4 1.4 4.6-4.6 4.6 4.6 1.4-1.4z"/></svg></span></button><div className="tg__body"><div className="tg__inner"><p>電話予約を受けていて、紙やExcelで管理している小規模飲食店向けです。高度な外部連携や大規模チェーン向けの複雑配席は初期版の対象外です。</p></div></div></div>
          <div className="tg"><button type="button" className="tg__btn" aria-expanded={false}><span className="q">Q</span><span className="t">料金はいくらですか？</span><span className="tg__ic"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden={true}><path fill="currentColor" d="M12 8.6l-6 6 1.4 1.4 4.6-4.6 4.6 4.6 1.4-1.4z"/></svg></span></button><div className="tg__body"><div className="tg__inner"><p>基本料3,000円／月＋通話50円／分（いずれも税別）。初期費用は0円です。詳しくは上の料金セクションをご覧ください。</p></div></div></div>
          <div className="tg"><button type="button" className="tg__btn" aria-expanded={false}><span className="q">Q</span><span className="t">通話がない月も通話料がかかりますか？</span><span className="tg__ic"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden={true}><path fill="currentColor" d="M12 8.6l-6 6 1.4 1.4 4.6-4.6 4.6 4.6 1.4-1.4z"/></svg></span></button><div className="tg__body"><div className="tg__inner"><p>かかりません。通話料は使った分だけです。1分未満は1分として計算します。</p></div></div></div>
          <div className="tg"><button type="button" className="tg__btn" aria-expanded={false}><span className="q">Q</span><span className="t">電話と手入力は別の画面ですか？</span><span className="tg__ic"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden={true}><path fill="currentColor" d="M12 8.6l-6 6 1.4 1.4 4.6-4.6 4.6 4.6 1.4-1.4z"/></svg></span></button><div className="tg__body"><div className="tg__inner"><p>同じ台帳です。電話で受けた予約と手動登録の予約が並び、見分けられるようになっています。</p></div></div></div>
          <div className="tg"><button type="button" className="tg__btn" aria-expanded={false}><span className="q">Q</span><span className="t">AIはどの席でも予約しますか？</span><span className="tg__ic"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden={true}><path fill="currentColor" d="M12 8.6l-6 6 1.4 1.4 4.6-4.6 4.6 4.6 1.4-1.4z"/></svg></span></button><div className="tg__body"><div className="tg__inner"><p>いいえ。店舗がAI予約用に開放した卓だけを使います。当日来店客向けの席を残せます。</p></div></div></div>
          <div className="tg"><button type="button" className="tg__btn" aria-expanded={false}><span className="q">Q</span><span className="t">AIが答えられない質問はどうなりますか？</span><span className="tg__ic"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden={true}><path fill="currentColor" d="M12 8.6l-6 6 1.4 1.4 4.6-4.6 4.6 4.6 1.4-1.4z"/></svg></span></button><div className="tg__body"><div className="tg__inner"><p>推測では答えず、店舗の転送先へ引き継ぎます。大きな人数の予約も同様です。</p></div></div></div>
          <div className="tg"><button type="button" className="tg__btn" aria-expanded={false}><span className="q">Q</span><span className="t">予約の変更・キャンセルはできますか？</span><span className="tg__ic"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden={true}><path fill="currentColor" d="M12 8.6l-6 6 1.4 1.4 4.6-4.6 4.6 4.6 1.4-1.4z"/></svg></span></button><div className="tg__body"><div className="tg__inner"><p>初期版では予約確定が中心です。変更・キャンセルは今後の追加候補です。</p></div></div></div>
        </div>
      </section>


      <section className="cta-band">
        <div className="cta-band__txt">
          <p className="cta-band__kicker">初期費用0円・申し込み時のカード登録不要</p>
          <h2>電話の予約を、<br />今日から台帳にそのまま</h2>
        </div>
        <div className="cta-band__acts">
          <a className="btn-apply btn-apply--w" href="/apply">無料で申し込む</a>
          <a className="cta-band__sub" href="#plan">料金を見る<span aria-hidden={true}>→</span></a>
        </div>
      </section>

      <footer className="panel ftr2" id="contact">
        <div className="ftr2__main">
          <div className="ftr2__brand">
            <p className="ftr2__logo">よやく台帳</p>
            <p className="ftr2__tag">飲食店向け 予約・電話管理。<br />電話の予約を、そのまま台帳へ。</p>
          </div>
          <nav className="ftr2__cols" aria-label="フッター">
            <div><p className="ftr2__h">サービス</p><ul><li><a href="#top">トップ</a></li><li><a href="#feature">機能</a></li><li><a href="#plan">料金</a></li><li><a href="#faq">よくある質問</a></li></ul></div>
            <div><p className="ftr2__h">はじめる</p><ul><li><a href="/apply">無料で申し込む</a></li><li><a href="/login">店舗ログイン</a></li><li><a href="/apply">お問い合わせ</a></li></ul></div>
          </nav>
        </div>
        <div className="ftr2__bar"><p>© 2026 よやく台帳</p><p>表示価格はすべて税別です</p></div>
      </footer>
      </main>
      </div>
    </div>
  )
}
