# studio.design/ja/business：PC実画面の調査レポート

- 取得日時：2026-11-25 01:00〜01:20（JST）
- 環境：Playwright + Google Chrome（headless）、ビューポート 1440×900、deviceScaleFactor 1、ロケール ja-JP
- 手順：networkidle まで待ち、さらに6秒待ってヒーローの描画（暗紺・左コピー・右ノートPC）を確認 → 700pxずつ、1.8秒の間隔でスクロールしながら撮影し、最下部（scrollY=11991、ページ高 12,894px）まで到達 → フルページも撮影。スクショは全枚自分で目視し、innerText と突き合わせた。
- Cookie・プロファイル系のポップアップは、どの回の読み込みでも出なかった。HubSpot の cookie banner スクリプトは読み込まれているが、表示はなかったので何もクリックしていない。

---

## A. ヒーロー（ファーストビュー）　→ shots/01_hero.png

- **背景**：暗い紺から青へのグラデーション。左上がやや明るい青（#4E79C1 付近）、中央左は #0A3AA9、下端は #0C3386、右上はほぼ黒（#060508）。左上から差す光のようなぼかしがあり、粒子やノイズは見えない。CSS のグラデーションではなく、2880×1800 の **PNG を背景画像に使っている**（下地色は #222222）。下側の角だけ半径12px で丸めてある。
- **ヘッダー**（背景は透明で、ヒーローの上に重なる。スクロールしても追従しない）
  - 左：白抜きのロゴ「**/Studio.Business**」（SVG）、点線の区切り、小さな文字で「法人向け製品紹介サイト」。
  - ナビ（右寄せ、白、14px）：導入事例／お役立ち資料／サポート／お問い合わせ
  - 右のボタン：「**法人向け製品資料**」。青塗り（#0766F4）のピル型（radius 999px）で、文字は白。150×38px。
- **左カラム**（幅はおよそ 45%、中央揃え）
  - 見出し：「**Webサイトを、／成果を生む基盤へ。**」（2行、白の極太）。h1 の中身は**SVG 画像**で、alt に文言が入っている。テキストではない。
  - 箇条書き（白い四角にチェックのアイコン付き）：「ランディングページの修正に2週間かかる」「文言を少し変えるだけでも費用が発生する」
  - 本文：「「Webサイトを変えたいけど変えられない」というお悩みを、／Studioなら解決できます。」
  - 主CTA：オフホワイト（#F7F7F7）のピル型、420×64px。左端に青い資料冊子のサムネイル、中央に青文字で「**法人向け製品資料を受け取る**」、右端に青いダウンロード矢印。
  - 副CTA：白文字の「**自社での活用を相談する**」。下に点線の下線、右に白丸の中の青い→。
  - バッジ：金色の月桂冠と「国内利用数 ノーコードCMS® **No.1**」（金のグラデーション、#E8A820 付近。画像）。その下に小さく「※ 株式会社東京商工リサーチ調べ」「ノーコードCMSで作成された国内のWebサイトの実績数（2025年12月末時点）」。
- **右カラム**
  - デバイス：正面向きの MacBook（スペースグレイ）。幅 1039px、x=653 から始まり、右端は画面外にはみ出している。
  - 画面の中身：**製品UIの動画**。左に Studio エディタの縦アイコンバー（「/S」ロゴ、各種アイコン）、右にプレビュー中のサイトがあり、「WE BRING IDEAS TO LIFE.」「企業の課題や変化に寄り添い パートナーとして共に考える」「01 - DRIVE GROWTH」「柔軟なソリューションで企業成長に貢献」「View More」ボタン、「02 - BRIDGE IDEAS」が見える。
  - 撮影タイミングによって、見出しは「マーケティングと分析を軸にビジネスの未来を描く」に変わり、写真には**ピンクの選択枠とカーソル**が出る。つまり「編集操作をしている様子」の録画になっている。ストック写真単体ではない。中に人物写真（オフィスを歩くシルエット）が入っているが、あくまでプレビュー内の素材。
  - 画面の左下に小さな一時停止ボタン（❚❚）がある。
- **右下のフローティング**（sticky ではなく position:fixed）
  - 442×150px。right 24px、bottom 24px、radius 8px。
  - 左半分：青地に製品ダッシュボードのスクショ。右半分：白地に「更新しやすいWebサイトで／**マーケティング**が進む」（「マーケティング」は青＋点線の下線）、その下に青いピル型「製品資料を受け取る ⤓」。右上に小さな「−」（最小化）。
  - 表示は**読み込みから7秒後**。CSS は `filter: blur(100px); opacity: 0` から1秒かけて出てくる設定（transition-delay 7000ms）。以降は全セクションに重なって表示され続ける。

---

## B. 以降のセクション（出現順）

ページ全体は、**#E1E1E1 のグレーの台の上に、角丸12pxの「板」が4px間隔で積み重なる**構造になっている。板と板のすき間に細いグレーの線が見える。

### 1. 導入実績（ロゴ帯＋数字）　→ 02
- 背景：白（ヒーローとは別の板）
- ラベル：なし
- ロゴ帯：横に流れるマーキー（sd-loop-box、speed=60、ホバーで停止）。見えたロゴは CC（切れ）／sansan／SOMPOホールディングス／SBI証券／NEOBANK 住信SBIネット銀行／Kanmu／FUJITSU／CTC／CAS…（切れ）。
- 見出し：「国内で **220,000** 以上のサイト、**30,000** 社以上に採用されています」。数字は青（#0766F4）の40px、それ以外は黒の太字。

### 2. 事例カード（同じ白い板の続き）　→ 02, 03
- 3カラムのカード。上半分が青ベタ（#0766F4）、下半分が白（細い枠線）。
- 青い部分：小さく「導入後の成果」、白の太字見出し（数字に点線の下線）、丸い顔写真アバター（3人・2人・2人）。
  - ①「サイト制作工数 90%削減」→ 白い部分に OMRON のロゴ、「● オムロン株式会社」
  - ②「新規事業LPを 1ヶ月で公開」→ SONY のロゴ、「● ソニーネットワークコミュニケーションズ株式会社」
  - ③「制作期間52%短縮 コスト80%削減」→ marui unite のロゴ、「● 株式会社マルイユナイト」
- ビジュアル：カード＋ロゴ＋人物の小さな写真

### 3. Issue　→ 03, 04
- 背景：暗紺（#0C1E3A 前後）。下に行くほど青くなる、1枚の縦長PNG（1440×2188）で、同心円の弧がうっすら入っている。この板は Solution まで続いている。
- ラベル：青い丸のペンアイコン＋「**Issue**」
- 見出し：「新たな施策を試そうにも／WebサイトやLPが／ボトルネックとなるケースがあります」（白、3行、中央揃え）
- 3カラム（細い縦線で区切り）。それぞれ円形の背景に、青系のフラットイラスト（人物とUI）。
  - 「キャンペーンLPを作りたいけど／制作に時間がかかる」（砂時計）
  - 「少し文言を変えたいだけなのに／依頼する必要がある」
  - 「脆弱性やバージョンなど、／運用保守のコストが高い…」（時計）

### 4. Solution（円図）　→ 04, 05, 06
- 背景：Issue と同じ板の続きで、ここでは青（#0D4DAA→#0C67EB）
- ラベル：「**Solution**」
- 見出し：「Studioなら事業運営に伴う／あらゆるWebサイトをスムーズに」
- **円形ハブ**：中央の半透明の円に白い「/Studio」ロゴ。点線のリングの上に、白い円のノードが8個（青いアイコン＋青い文字）並ぶ。上から時計回りに、セキュリティ強化 脆弱性対策／代理店向け 専用ページ／新規事業の立ち上げ／LPO・EFO／事例・記事の追加／サイト改善／新規LPの制作／採用サイトの立ち上げ。
  - ノードの文字は innerText に出てこない。**円図はまるごと SVG 画像**（1708×1708 のSVGが2枚）。
- 円の背後に、巨大で薄い英字が横に流れている。画面に見えたのは「…s to run」「smoot…」。中身は SVG「Everything your business needs to run its websites smoothly.」をマーキー（speed=40）で流したもの。
- 下に「**新しく作りたい** ／ **ちょっと変えたい**」（白の点線下線）と「といった、日々のサイト要望にお応えします」。
- CTA：白いピル型（473×64px）。資料サムネイル＋青い小バッジ「3分でわかる」＋青文字「製品資料をダウンロード」＋⤓。

### 5. Benefit 01　→ 06
- 背景：白の板。2カラムで、左がビジュアル、右がテキスト。
- 左：ななめ45°ほどから見た銀色の MacBook。左端は画面外に切れている。画面にはエディタのUI（左にフォームパーツのパレット、右に「お問い合わせフォーム」、入力欄、Cancel／送信する ボタン）。**ノートPCと画面を1枚に焼き込んだ透過PNG**（1911×912）で、動画ではない。
- ラベル：「**Benefit 01**」
- 見出し：「来週ではなく／**「今日」**出せる」（「今日」は青＋点線の下線）
- 本文：「要件をまとめて、制作チームに依頼をして、／社内での回覧を行って、また修正して…／社内調整にかかる時間を減らし、／すぐにサイトに反映できます。」
- チップ（薄いグレーのピル型に青い点）：「最短1日で公開」「運用コスト80%削減」

### 6. Benefit 02　→ 07
- 背景：白の板（左右反転、row-reverse）。左がテキスト、右がビジュアル。
- ラベル：「**Benefit 02**」
- 見出し：「Webサイトを／**誰もが使える武器**に」（青＋点線の下線）
- 本文：「「制作チームに依頼しないと変えられない」状況を脱却し、／マーケターや企画/広報・人事など、／サイト制作経験がない人でも運用できます。／Webサイトを、事業チームのインフラに。」
- チップ：「実行スピード2倍」「CVR140%向上」
- 右：斜め上から見下ろした MacBook（キーボードまで見える）。右と上が板からはみ出している。画面はエディタ＋プレビューのサイト（「THE MARKETING」「圧倒的顧客理解が、事業を成功させる。」、カーソル付き）。**焼き込みの透過PNG**（1940×1348）。

### 7. Featureグリッド　→ 08, 09
- 背景：白
- ラベル：「**Feature**」
- 見出し：「主な機能」
- 上段は大きなカード2枚。上が青ベタの帯で、中にUIの画像（1280×720 の静止画）、下が白地にタイトルと説明。
  - 「AI搭載のサイトエディタ」：画像はプロンプト欄「英語に変換してください」、ピンクの枠で選ばれた見出し「大規模サイトにも、ノーコードの機動力を。」、ピンクのカーソル。
  - 「運用しやすいCMS」：画像はCMSの画面で、記事「『Editor 5.0』正式リリース — 4つのAI機能が新登場。…」。説明に「WordPressからのインポートや、APIも提供しています。」
- 下段は小さなカード 4×2。白地、1px の #E6E6E6 枠、radius 8px、左上に青いアイコン、太字のタイトル、2行の説明。
  - 独自ドメイン接続／サーバー不要／サイト高速表示／SEO対策／フォーム／外部ツール連携（GA4・GTM）／カスタムコード／既存サイトへの部分導入（「/lp」）

### 8. Customer Story　→ 09, 10, 11, 12
- 背景：白
- ラベル：「**Customer Story**」
- 見出し：「お客様の声」
- 大きなカード2枚。グレー地（#F6F6F6）、radius 12px。
  - 上は写真。左は OMRON ロゴの壁の前に3人、右はスーツの男性がインタビューを受けている様子。写真の左下に青いピル「導入後の成果」。
  - メタ情報は「1,001名〜 ⋮ 製造業」。**画面上では2枚とも同じ表記**だった。
  - 見出し：左「サイト制作工数／**90%**削減」、右「サイト改善の／リードタイムが**大幅に圧縮**」（青＋点線の下線）
  - 本文のあと、下部にロゴ（OMRON／JR東日本）と「● オムロン株式会社」「● 東日本旅客鉄道株式会社」
- 「他にも数多くのお客様に**Studio**をご利用いただいております。」
- カルーセル（sd-carousel、3秒ごとに自動送り、移動600ms、最大7枚、ホバーで停止）。小カードは、ドット柄のグレー地に白いロゴタイル、太字のタイトル、会社名。
  - 画面に見えた会社：株式会社マルイユナイト／パーソルキャリア株式会社／富士通株式会社／住信SBIネット銀行株式会社／カシオ計算機株式会社／SOMPOホールディングス…（切れ）
  - タイトルの例：「運用の効率性とセキュリティを両立。約200ページにおよぶ大規模サイト移行プロジェクトの舞台裏」「高品質なLPを1週間で構築！Studio導入で新規アプリ登録者目標130%を達成」など。
- 下：白いアウトラインのピル「全ての導入事例を見る →」、右に青丸の ←／❚❚／→

### 9. Support　→ 12, 13, 14
- 背景：白
- ラベル：「**Support**」
- 見出し：「国産ならではの丁寧なサポートで／サイト制作から運用まで支援します」
- 2×2 の**青ベタカード**（#0766F4、radius 8px）。上部に白枠の小さなピル、白の見出し、説明。下部に白い枠のUIイラスト（静止画）。
  - Support「担当者によるサポート」：女性・男性の顔写真3人と、メール／Meet／Slack のアイコン
  - Community「ユーザーコミュニティ」：「Studio Community👋」の画面
  - Experts「制作パートナー」：「200以上のパートナーと提携」、パートナーのカードに★4.9（23）
  - Academy「豊富な学習コンテンツ」：YouTube のアイコンと /S のアイコン付きのエディタ画面

### 10. Security　→ **PC画面には表示されていない**
- DOMには残っている（h2「Webサイトを支える万全のセキュリティ」、監査ログ／管理画面のIPアドレス制限／SLA99.9%／権限管理／ISO/IEC 27017:2015 認証）。ただし、その板（`._c288`）は 1440px 幅で **`display:none`**。スクショにも映っていない。
- 画面上は Support のすぐ後に Custom Proxy が来る。

### 11. Custom Proxy　→ 14, 15
- 背景：左右2枚の板。左が白、右が青ベタ。
- 左：ラベル「**Custom Proxy**」、見出し「サイトの一部から、／スモールスタートも可能」、本文「今お持ちのWebサイトはそのままに、ランディングページ・キャンペーンサイトなど、／更新頻度の高いページのみをノーコード化することが可能です。」、テキストリンク「カスタムプロキシについて詳しく見る →」（青＋点線の下線）。
- 右：ツリー図。sample.jp → sample.jp/product、sample.jp/pricing、**sample.jp/campaign_lp**（白くハイライトされ、ペンのアイコンとチェックが付く）。下に「お持ちのWebサイトの **一部だけ** をノーコードに。」。この右パネルはまるごと**画像**（1240×1148）。

### 12. 資料（Resource）　→ 15, 16
- 背景：左右2枚の板。左が青ベタ、右が白。
- 左：資料表紙のサムネイルを斜めのグリッドに並べた画像（「LP制作・運用の事例集」「ノーコードで実現するWeb制作の新しい常識」「導入事例集」「30分でわかる！Studio製品説明セミナー」など）。スクショ15と16でグリッドの位置がずれているので、動いている可能性がある。
- 右：ラベル「**Resource**」、見出し「お役立ち資料」。グレー（#F6F6F6）の行が3つあり、それぞれサムネイル＋太字のタイトル＋「ダウンロード」（点線）＋青丸の⤓。
  - WordPressとStudioの違いとは？／エンタープライズ企業のためのLP運用ガイド／内製化で実現する新しいサイトリニューアル

### 13. Plan（料金表）　→ 16, 17
- 背景：白
- ラベル：「**Plan**」
- 見出し：「要件に合わせて／適切なプランをご提案いたします」
- 3カラムの表。外枠 1px #E6E6E6、radius 10px、縦の区切り線あり。
  - **Business**：「小規模サイト」（青いタグ）での利用におすすめ。**¥3,980/月**。
    - 共通機能：ページ数300、バージョン管理120日間、独自ドメイン接続/公開、GA・GTM連携、有料プラン専用サポート
    - もう一つの「共通機能」（見出しが2回出てくる）：リダイレクト、権限制限(公開設定を除く)、Webhook連携
  - **Business Plus**：「複数人」での利用におすすめ。**¥9,980/月**。
    - Businessプランに加えて：高度な権限制限、優先サポート対応、アクティビティログ30日間（以上は青文字）、カスタムヘッダー
    - アドオン（有料）：＋カスタムプロキシ。「詳しく見る」
  - **Enterprise**：「多様なニーズ」に対応可能。**要見積り**。
    - 大規模アクセスにも対応可能、ページ数無制限、SLA99.9%保証、同時接続数保証、アクティビティログ360日間、IPアドレス制限、銀行振込でのお支払い、専用Slackチャネル、専任サポート
  - ボタン（青塗りのピル、356×54px）：無料ではじめる／無料ではじめる／お問い合わせ
- プラン名は英字の極太38px、価格は大きな太字。

### 14. FAQ　→ 17, 18, 19
- 背景：左右2枚の白い板（左は細め、右は広め）
- 左：ラベル「**Q&A**」、見出し「よくあるご質問」
- 右：アコーディオンが2件（グレー #F6F6F6、青の「Q.」、太字の質問、右に青い⌄）。「Q.SEO対策は可能ですか？」「Q.コンテンツやデザインデータのバックアップについて」。どちらも閉じた状態。

### 15. フッター　→ 18, 19
- 背景：白の板
- 左上に小さく「Studio 法人向け製品紹介サイト」。右上にCTAが2つ。白アウトラインのピル「自社での活用を相談する →」と、青いピル（資料サムネイル＋「3分でわかる」バッジ＋「法人向け製品資料を受け取る ⤓」）。
- 下：左に縦のナビ（Top／導入事例／お役立ち資料／サポート／お問い合わせ）、右に巨大な黒のワードマーク「**/Studio.Business**」（幅800px）。その下に「利用規約・プライバシーポリシー ↗」「運営会社 ↗」「© 2026 Studio, Inc. All Rights Reserved.」。© の行は右下のフローティングに一部隠れている。

---

## C. デザインシステム（実測値つき）

| 用途 | 値 | 根拠 |
|---|---|---|
| ヒーローの地 | 紺〜青の画像。#0A3AA9（中央）〜#0C3386（下）、右上はほぼ黒。下地は #222222 | PNG を背景画像に使用。色はスクショから採取 |
| Issue／Solution の地 | #0C1E3A（暗紺）→ #0C67EB（青） | 縦長PNG、スクショから採取 |
| ページの台 | **#E1E1E1** | `._c0` の background-color |
| 本文の地（板） | **#FFFFFF**。サブ面は **#F6F6F6** | computed |
| アクセント青 | **#0766F4**（rgb 7,102,244） | ボタン、数字、青カードの computed |
| CTA白 | **#F7F7F7**（ピル型） | computed |
| 金バッジ | #E8A820 付近（グラデーション、画像） | スクショから採取 |
| 文字 | 見出し #222222、本文 #333333、補足 #707070／#888888、暗い地の上の文字 #F6F6F6〜#F7F7F7 | computed |
| 枠線 | #E6E6E6（1px） | 機能カード、料金表 |

- **フォント**
  - 和文：**ゴシックMB101**（モリサワ。fonts.studio.design 経由の TypeSquare 系）。B（見出し）／DB（ラベル・リンク）／R（本文）の3ウェイト。
  - 見出しの h2 は 40px、行間 52px、700。
  - 英数字：見出しや数字も MB101 B。料金表のボタンだけ Inter 600＋Noto Sans JP 600。アイコンは Material Symbols／Material Icons／Font Awesome。
  - 印象：角の立った和文サンセリフで、太いウェイトをはっきり使い分けている。
- **余白・max-width**
  - 板の幅は 1440px（ビューポートいっぱい）。中のコンテンツは `max-width: calc(100% - 128px)` で **1312px**（左右64px）。
  - 板の上パディングは80px、Issue は 90/124px。ヒーローは 146/80px。板同士のすき間は4px。
- **カード**
  - 板は radius 12px。機能の小カード・Support カード・フローティングは 8px。料金表は 10px。
  - 影は**どこにも使っていない**（box-shadow:none）。奥行きは「グレーの台＋白い板」と枠線で出している。
  - 青い帯の上部があるのは、事例カード（上半分）、Feature の大カード（画像の背景）、Support カード（全面が青）。
- **CTAの種類**
  1. オフホワイトのピル（左に資料サムネ＋青文字＋⤓）：ヒーロー、Solution
  2. 青塗りのピル：ヘッダー、料金表、フローティング、フッター
  3. テキスト＋点線の下線＋丸矢印：「自社での活用を相談する」「カスタムプロキシについて詳しく見る」
  4. 白のアウトラインピル：「全ての導入事例を見る」、フッター
  5. 右下の fixed フローティングバナー
- **写真と製品UIの使い分け**
  - 製品UIを使っているのは、ヒーロー（動画）、Benefit 01・02（焼き込みPNG）、Feature の大カード、Support のイラスト内。
  - 人物写真を使っているのは、事例カードの小アバター、Customer Story の大写真、Support の顔アイコンなど、**「お客様・サポート担当」を見せる箇所だけ**。
  - Issue だけはフラットイラスト。

---

## D. リズム（借りるときの骨格）

基本は**1つの板に1メッセージ**。見出しは中央揃えで2〜3行に区切り、その下にカード群を置く型を繰り返している。

情報密度：
- 高いのは Feature（10枚）、料金表、Customer Story のカルーセル。
- 低いのは Issue／Solution、Benefit。広い余白に大きな見出しとビジュアル1つ。
- 左右で2枚に割った板（Custom Proxy／Resource／FAQ）が、後半のテンポに変化を付けている。

| # | セクション | 背景 | 構成 |
|---|---|---|---|
| 0 | ヒーロー | **暗紺**（画像） | 左コピー／右ノートPC動画 |
| 1 | 導入実績＋事例カード | **白** | マーキー → 数字 → 3カード（上半分が青） |
| 2 | Issue → Solution | **暗紺 → 青**（1枚の縦長グラデ画像） | 3カラムのイラスト → 円形ハブ → CTA |
| 3 | Benefit 01 | **白** | 左PC／右テキスト |
| 4 | Benefit 02 | **白** | 左テキスト／右PC |
| 5 | Feature | **白** | 2枚の大カード＋4×2 |
| 6 | Customer Story | **白**（カードは #F6F6F6） | 2枚の大カード＋カルーセル |
| 7 | Support | **白** の上に**青カード** 2×2 | |
| 8 | Custom Proxy | **白｜青** の左右分割 | |
| 9 | 資料 | **青｜白** の左右分割（Custom Proxy と左右逆） | |
| 10 | Plan | **白** | 3カラムの料金表 |
| 11 | FAQ | **白｜白** の左右分割 | |
| 12 | フッター | **白** | CTA＋巨大ワードマーク |

流れは「暗 → 白 → 暗→青 → 白×4 → 白の上の青 → 白｜青 → 青｜白 → 白 → 白｜白 → 白」。ページ全体は #E1E1E1 の台の上に乗っている。暗い色は前半の2ブロック（ヒーロー、Issue/Solution）だけで、後半は白と青のカードでリズムを付けている。

---

## E. スクショ一覧（/workspace/studio-business/shots/）

| ファイル | 内容 |
|---|---|
| 00_hero_initial.png | ヒーロー（動画の別フレーム：ピンクの選択枠＋カーソル） |
| **01_hero.png** | ヒーロー（ファーストビュー全体＋右下のフローティング） |
| 02_hero-bottom_logos_stats_casecards.png | ヒーローの下端、ロゴ帯、220,000／30,000、事例カードの上部 |
| 03_casecards_issue.png | 事例カードの下部（ロゴ・社名）、Issue の見出し |
| 04_issue_solution-head.png | Issue の3カラム、Solution の見出し、円図の上部 |
| **05_solution-circle.png** | Solution 円図の全体、「新しく作りたい／ちょっと変えたい」、CTA |
| **06_solution-cta_benefit01.png** | Solution の CTA、Benefit 01 |
| 07_benefit02.png | Benefit 01 のチップ、Benefit 02、Feature のラベル |
| 08_feature-top.png | Feature の見出し、大カード2枚 |
| 09_feature-grid_customerstory-head.png | Feature の 4×2 グリッド、Customer Story のラベル |
| 10_customerstory.png | Customer Story の大カード（写真） |
| 11_customerstory_carousel.png | 大カードの本文・ロゴ、カルーセル |
| 12_carousel-nav_support-head.png | カルーセルの操作ボタン、Support の見出し・カード上部 |
| 13_support-cards.png | Support の 2×2 カード |
| 14_support-bottom_customproxy.png | Support の下部、Custom Proxy |
| 15_customproxy_resource.png | Custom Proxy の右図、資料 |
| 16_resource_plan-head.png | 資料の残り、Plan の見出し・料金表の上部 |
| **17_plan_faq-head.png** | 料金表の全項目、FAQ の上部 |
| **18_faq_footer.png** | FAQ、フッターの上部 |
| 19_footer-bottom.png | フッター全体（最下部） |
| 99_fullpage.png | フルページ（1440×12,894）。遅延読み込みの関係で一部の画像が空白の可能性あり。正はビューポートのスクショ |
| m01_mobile_hero.png | （任意）390px 幅のヒーロー |
| cmp_original.png | G の再現比較用。オリジナルの動画を t=2s で止め、フローティングを非表示にしたもの |

---

## F. HTML構造の調査結果（F12 相当）

- **ビルダー**：`<meta name="generator" content="Studio.Design.HRC">`。Studio で書き出したページ。`window.__NUXT__` や `#__nuxt` はないので、**Nuxt ではない**。旧来の Studio（Nuxt 製）とは違う新しいレンダラー（HRC）で、静的HTMLに小さなランタイムと Custom Elements を載せた作り。
- **クラス命名**
  - 役割を表すクラス：`box` / `text` / `img` / `image image--horizontal|vertical` / `video`
  - 要素ごとのハッシュクラス：`_c75`、`_c716` など（`_cNNN`）
  - アトミックなユーティリティクラス：`_p11`、`_p4t` など（`_pXX`）
  - スコープ用の属性：`data-scope-v2-<hash>`
  - 隙間は `._cNNN > * { --gap-h; --gap-v }` という CSS 変数で、flex の gap として指定している。
- **階層**：`body > div._c0`（台、#E1E1E1、overflow:clip）> `main._c60`（flex column）> 板 `div`（radius 12px）が縦に並ぶ。ナビ用のモーダルは `<dialog id="sd-modal-…">`（translateX(100px) からフェードイン）。フローティングは `div._c528`（position:fixed）。
- **ブレイクポイントごとに要素を複製**：ヒーローのデバイスは DOM 内に4組ある。`video` 要素も4つで、表示されるのは1つだけ（他は display:none の親の中）。スマホではデバイスが見出しと箇条書きの間に移動する（m01）。セキュリティの板も display:none で残っている。
- **Custom Elements**：
  - `sd-video`／`sd-video-player`：動画と再生/一時停止の slot
  - `sd-loop-box`：マーキー。speed 属性、hover-pause
  - `sd-carousel`：data-interval-duration=3000、animate-duration=600、hover-stop
  - `sd-toggle`：FAQ のアコーディオン
- **画像**（img は 240個）
  - 最初は `src` に空のSVGプレースホルダ（data URI、元画像と同じ縦横比）が入り、`data-sd-img-src` に元のURLを持つ。`sdImg` ランタイムが `_small`／`_middle`／`_regular` の webp 版に差し替える。解像度は `@media (max-resolution:1dppx)` などで出し分け。
  - 背景画像は `style="--img-origin:url(); --img-small:url(); …"` で CSS 変数に入れ、`.image__bg-container::before` が background-size:cover で描く。
  - ファイル名に元のサイズが入っている（例：`s-2078x1465_…`）。ストレージは storage.googleapis.com/studio-design-asset-files と studio-cms-assets。
- **フォント**：
  - fonts.studio.design/ts/ot-gothicmb101pr6n-{bold,debold,regular}/fonts.css（ゴシックMB101 B/DB/R JIS2004）
  - Google Fonts：Noto Sans JP 600、Inter 600、Material Symbols Outlined
  - storage 上に置いた Material Icons と Font Awesome 6.4.2
- **アニメーション**：
  - `.appear` クラスが付いた要素が初期状態（opacity 0、blur など）。IntersectionObserver で画面に入ると `.appear` が外れ、CSS の transition で最終状態に移る（`data-appear`／`data-inited-appear`）。
  - フローティングは `blur(100px)・opacity:0`、7000ms 待ってから1000ms の ease-in-out。
  - JS のアニメーションライブラリ（GSAP、Lenis など）は見当たらない。`@keyframes` もなく、transition だけ。
  - `prefers-reduced-motion` 用の @media が4か所ある。
  - マーキーは `sd-loop-box` がクローンを作り、transform で流している。
- **sticky／fixed**：右下のバナーは `position:fixed; inset:auto 24px 24px auto; width:442px; z-index:2; radius 8px`。スマホではバナーが下端いっぱいの帯になる（m01）。ヘッダーは fixed ではない。
- **メタ情報**
  - title：「Webサイトを、成果を生む基盤へ。| Studio.Business」
  - description：「導入企業数30,000社・国内利用数No.1のノーコードCMS「Studio」。…」
  - OG／Twitter：summary_large_image。画像は production-os-assets/assets/40786f6b-…
  - canonical：https://studio.design/ja/business
  - **robots: noindex, nofollow**
- **タグ・計測**
  - GTM：GTM-5GJQ8DV、GTM-PGZF5VTC（`.loadingPGZF5VTC{visibility:hidden}` のちらつき防止付き）
  - GA4：G-ZDT5KMYNW4、G-V69V3QSWXD
  - Google 広告：AW-10847636929
  - HubSpot（portal 21650236：analytics、collected forms、cookie banner、web interactives）
  - その他：Microsoft Clarity、Meta Pixel、Pinterest、X（uwt.js）、Bing UET、Yahoo!（ytag／コンバージョン）、OpenAI の oaiq（bzrcdn.openai.com）、FirstPromoter
- **保存物**
  - dom.html（描画後の outerHTML）、innerText.txt（ページ全文）
  - analysis.json、analysis2.json（計算済みスタイル、セクション矩形、video 情報）
  - media.json（読み込んだ画像・フォント・動画）、requests.txt

---

## G. デバイスモックアップの仕組みと再現方法

### G-1. ヒーローのノートPC：**フレーム画像の上に動画を絶対配置で重ねた2層構造**

```
div._c716  （ラッパー：position:relative; display:flex; 中央揃え; max-width:72.15% → 幅1039px @1440）
├─ img._c717   （MacBook のフレーム。2078×1465 の透過PNGを webp で配信。width:100%; aspect-ratio:2078/1465）
└─ div._c718   （position:absolute; フレームと同寸; display:flex; flex-direction:column;
   │            justify-content:center; align-items:center; z-index:1）
   └─ sd-video-player._c719 （width:86%; height:79.5%; border-radius:10px 10px 0 0）
        ├─ sd-video._c720 （width/height:100%; overflow:hidden; radius 10px 10px 0 0; object-fit:contain）
        │    └─ <video autoplay muted loop playsinline src="…mp4#t=0.01">
        ├─ div[slot=play]  ／ div[slot=pause]（12×12px、画面の左下にある ❚❚）
```

- **フレームの画面部分は透明ではない**（黒ベタで非透過。中心のアルファは255）。くり抜いた穴に入れているのではなく、**動画を z-index:1 で上に被せて黒い画面を隠している**。
- **位置合わせ**は、フレームと同寸の absolute レイヤーの中で flex を使い、**幅86%・高さ79.5%の矩形を中央に置くだけ**。実測では frame (653,88,1039×732) に対して screen (726,163,893×582)。左右に7%、上下に10.25%ずつ空く計算。transform、clip-path、mask は使っていない（すべて none）。
- 角丸は**上だけ10px**（画面の上端の角を、ベゼルの丸みに合わせる）。下は0（チンの部分に接する）。スマホ版は同じ構造で radius 6px のものもある。
- **動画**
  - `s-1654x1080_a39da3a6-….mp4`
  - H.264 High、1654×1080、60fps、yuv420p、**17.0秒**、約10.5Mbps、**22.4MB**
  - poster なし。src に `#t=0.01` を付けて、最初のフレームを即座に表示させている。
  - 属性は autoplay、muted、loop、playsinline。
  - 映像の中身は**エディタの画面録画を1本に焼き込んだもの**。左のツールバーもプレビューのサイトもカーソルも全部動画の中にあり、DOM で重ねているのは一時停止ボタンだけ。
- **読み込み**：`sd-video` が IntersectionObserver（rootMargin 100%）で近づいたときに初めて `src` を付ける。非表示の複製は読み込まない。
  - ファイル名の `s-WxH_` から、メタデータが届くまでの仮サイズを `width` と `aspect-ratio` で確保している（`reserveIntrinsicSize`）。
  - 再生・一時停止は slot の play／pause ボタンで切り替え、`is-playing` 属性で表示を変えている。
- **レスポンシブ**：Studio はブレイクポイントごとに要素の木を丸ごと複製し、表示を切り替える方式。どの幅でも、フレームに対する %（86%／79.5%）は同じ。スマホではデバイスの幅が約307px の画面になる。

### G-2. Benefit 01／02 のノートPC：**1枚に焼き込んだ透過PNG**

- `s-1911x912_…png`（Benefit 01）と `s-1940x1348_…png`（Benefit 02）。どちらも RGBA で、周囲は透明。斜めのノートPCと画面のUIが**最初から1枚に合成されている**。video、iframe、canvas は0個で、`<img>` が1枚だけ。
- 斜めのパースは画像の中で作ってあり、CSS の perspective や transform は使っていない。板からはみ出す見た目は、img を板より大きく置き（例：x=-137, 幅975）、親の overflow で切っているだけ。
- Feature のカード、Support のイラスト、Custom Proxy の図、資料のグリッドも、すべて**静止画**（webp）。動画は**ヒーロー1本だけ**。

### G-3. 再現コード（/workspace/studio-business/repro/index.html）

repro/ には frame.png（オリジナルのフレームPNG）、screen.mp4（オリジナルの動画）、hero-bg.webp、headline.svg を置いた。差し替えるときは、フレームの画面部分の比率に合わせて 86%／79.5% と radius を調整すればよい。

```html
<div class="device">
  <img class="device__frame" src="frame.png" width="2078" height="1465" alt="">
  <div class="device__screen-layer">
    <div class="device__screen">
      <video src="screen.mp4#t=0.01" autoplay muted loop playsinline preload="auto"></video>
      <button class="device__toggle" aria-label="pause">❚❚</button>
    </div>
  </div>
</div>
<style>
.device{position:relative;flex:none;width:72.15%;display:flex;justify-content:center;align-items:center}
.device__frame{display:block;width:100%;height:auto;aspect-ratio:2078/1465}
.device__screen-layer{position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;justify-content:center;align-items:center}
.device__screen{position:relative;width:86%;height:79.5%;border-radius:10px 10px 0 0;overflow:hidden}
.device__screen video{display:block;width:100%;height:100%;object-fit:contain}
.device__toggle{position:absolute;left:13px;bottom:13px;width:12px;height:12px;border:0;background:none}
</style>
```

（index.html には、ヒーローの背景・左コピー・CTA も入れた最小構成のページを置いている。デバイスの top を実測の88px に合わせるため `align-self:flex-start; margin-top:-58px` を足した。）

### G-4. 検証

- 同じ 1440×900 で、オリジナルと再現版の両方の動画を **t=2.0s で止め**、フローティングを非表示にして撮影し、比較した。
- **矩形が完全に一致**：frame は x653 y88 1038.95×732.45、screen は x725.77 y163.08 893.48×582.30（両方とも同値）。
- デバイス領域（653,88〜1440,820）の画素差：**平均の絶対差は 2.2/255、差が30を超える画素は1.1%**。画面部分だけだと平均2.5、1.5%。残っている差は、一時停止アイコン（オリジナルは停止中の▶、再現版は ❚❚）と、ヒーロー背景の解像度の違い（再現版は1440pxに縮小）。
- 比較画像：repro/side_by_side.png（左がオリジナル、右が再現版）。再現版の全体は repro/repro_screenshot.png。

### G-5. 再現するときの要点

1. フレームは**画面が黒ベタのPNGでよい**（穴あきにする必要はない）。動画を上に被せて隠す。
2. 位置は **% 指定＋flex の中央寄せ**で決める。ピクセルを固定しないので、フレームの幅を変えても画面が追従する。
3. 動画は `muted autoplay loop playsinline` が必須（iOS で自動再生させるため）。`#t=0.01` で最初のフレームを即表示し、IntersectionObserver で遅延読み込みする。
4. 22MB は重いので、自分で作る場合は 1280px 前後・30fps・H.264 CRF 23〜26（必要なら WebM/AV1 も併用）にし、poster 画像を付けるとよい。
5. 斜めのデバイスは CSS の 3D で作らず、**合成済みの透過PNG**にしたほうが崩れない（Studio もそうしている）。

---

### 所感（1段落）

全体の印象は、「グレーの台に角丸12pxの白い板を4px間隔で積む」構造と、#0766F4 の1色だけのアクセントによる、きれいに整理された B2B のランディングページ。影を使わず、写真は人物にだけ使い、製品の見せ方は動画1本と焼き込みPNGに絞っている。そのため情報量のわりに軽く見え、暗紺のヒーローと Issue→Solution の青グラデだけが「場面転換」として効いている。点線の下線による強調と、資料サムネ付きのピル型CTAがページ全体で繰り返され、ブランドとしての一貫性になっている。
