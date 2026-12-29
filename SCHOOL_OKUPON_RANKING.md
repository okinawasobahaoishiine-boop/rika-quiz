# 塾生版オクポンツクール順位（本番・テスト版）

## 仕様
- 理科アプリの登録済み Supabase UID（`student_profiles.id`）を使う。同じ GitHub Pages オリジン内でログイン状態を利用し、学校版は匿名ログインを新規作成しない。学校版のURLにUID/トークンを含めず、公開Sitesへも送信しない。
- 既存の中1〜中3登録プロフィールのうち、登録ニックネームが空白ではない・auth.users.is_anonymous IS TRUE・teacher_accountsに存在しないアカウントだけを初期名簿として別テーブルに保存する（実際の対象件数は反映直前に管理者が件数のみ照合）。この既存学年案内と同等の条件は初期登録・先生一覧/追加・生徒RPC/順位集計で共通に再確認し、教師・非匿名・空名・学年外が混入しない。学年はその登録時のDB値。追加登録は先生が登録ニックネーム・学年を確認し、先生ページで追加する。既存ログインは匿名認証UIDに紐づく端末アカウント認証であり、本人確認・在籍保証とは異なる。新端末/ブラウザでUIDが変わる場合は実際の同一人物と自動判定できない。
- 初回スコアをサーバー反映した後、匿名既定の案内。匿名のまま／登録ニックネーム（サーバーで取得）／任意ニックネームを明示選択、後から変更可能。初回案内はフルスクリーンプレイ中の盤面を覆わない。ニックネーム入力は24字、明らかな連絡先・先生名の偽装を拒否。本名等の完全な自動検知は不可。
- 全ステージの最高点（同点同順位）。塾全体／自分の学年。生徒に他人のUID・プロフィール・本来の登録ニックネームを返さず、匿名または明示公開された表示名とスコアだけ。先生の「オクポン（先生）」の記録も同じ順位に含まれる。学年別表示でも比較対象に含める。
- 先生画面は既存 `is_science_teacher()` RPC をサーバーで毎回確認。登録ニックネーム・学年・最高点・選択された表示名・未プレイ・追加待ちを確認できる。実名取得不要。
- 既存の公開ゲームv18を同一オリジン学校用HTMLとして用意。4ステージ、53姿、既存公開アート、スワイプ、点・進化・図鑑、リセット仕様を保持。公開バナー、既存端末匿名順位・記録・ゲーム進行に変更なし。学校版はそのアカウント専用の新しいゲーム保存領域で開始。既存公開端末の記録は本人UIDと確認できないため自動合算しない。別版・別順位と表示。
- 生徒/先生画面に「※テスト版・集計調整中」を明示。最高点は端末計算で、範囲・整数/4の倍数・単調更新・本人UIDはサーバーで検証。プレー再現/改ざん完全防止ではない。正式成績や報酬の基準に使わない。
- 直接テーブルアクセスをRLSとGRANTで拒否。公開権限・サービスキーを変更しない。全RPCは `auth.uid() = p_expected_user` を確認し、認証切替のレースを防ぐ。

## 確認方法・反映順
初期移行の後、先生共通順位の追加移行 `20261229_school_okupon_teacher_shared_rank.sql` を適用。初期移行を再実行しないこと。

1. メモリ専用実PostgreSQL互換 PGlite では `NODE_PATH=/path/to/node_modules node scripts/test-school-okupon-pglite.cjs`。新品の**隔離テストDB**で `psql -d school_okupon_test_local -f scripts/test-school-okupon.sql`（空DB、DB名制約あり）。本番接続先では実行しない。Postgresが必要。
2. 本番を使わない架空データの実ブラウザ検証：`node scripts/test-school-okupon.cjs`。Playwright、Chromium（指定は CHROMIUM_PATH）。全リクエストはfixtureで遮断し、Supabase通信も模擬。スマホ幅390/320。実理科ホーム・先生ページからの入口試験は `ENTRY_NODE_MODULES=/path/to/node_modules CHROMIUM_PATH=/path/to/chromium python scripts/test-school-okupon-entry.py`（Python Playwright、ローカルReact18/ReactDOM18/Babel7.24.7）。
3. ユーザーが本番に反映する意思と初期登録名簿の範囲を確定したら、既存の `public.student_profiles.id` UUID・学年、`public.is_science_teacher()` 真偽値RPCの整合を確認し、SQL migration `supabase/migrations/20261229_school_okupon_ranking.sql` を1回適用。初期名簿スナップショットなので再実行は意図して失敗する。
4. mainの最新状態と候補差分を検証し、安全に反映（既存公開承認方針を遵守）。`index.html` キャッシュ版更新、`pet-app.jsx` の2つのゲームリンク・`teacher.html` の新入口を有効にする。学校版URL：`https://okinawasobahaoishiine-boop.github.io/rika-quiz/school-okupon.html`。
5. 公開版や他アプリにも既存理科登録者の入口を追加したい場合は、公開版のHTML（v18を保った別バージョン）に学校版リンクを追加する。例：`<a href="https://okinawasobahaoishiine-boop.github.io/rika-quiz/school-okupon.html" rel="noreferrer">理科に登録済みの塾生はこちら</a>`。元の公開版ランキング・保存ロジックは維持。**この候補ではSiteを変更していない。**
6. 本番向けの検証は教師の実権限、本人が承認した架空/検証用の生徒アカウントのみ。実在生徒の成績や個人情報をテストに使用しない。実機で既存ログイン→学校版への遷移を確認。ロールバックはmainの学校版リンクを戻す（別テーブルを不用意にDROPしない）。

追加修正検証：`node scripts/test-school-okupon-shared-rank.cjs`（隔離 PGlite）で初期38ガードと共通順位・同点・学年別・匿名性・権限を確認。更新版 Chromium fixture 28項目も PASS。

## 原型と制約
公開v18 HTMLの取得元：`https://city-life-puzzle-20261227.oishi-okinawa-soba.chatgpt.site/`（取得ファイル SHA-256 `26727a0ebfe456d66ca29a7af9b2d04301e2ed62fb1f99788639f403d1f99f47`、Cloudflare付加スクリプト除去）。公開画像は元の公開URLから読み込み（画像のみ、no-referrer）。外部Siteのアートの継続維持が必要。学校版HTMLのルール・行動は原型と同一、ランキング関連・保存キー・入口のみ変更。

## 検証の現状
- adapter 44個の架空テスト、JS構文検証済み。PGliteの新規メモリDBで**実 migration SQL / 2ロール / RLS / account binding / 先生権限 / 匿名公開 / 同点 / 学年 / 名簿追加 / 教師・非匿名・空名・学年外除外 / 後から対象外になったアカウント拒否の38ガード・SQL_FIXTURE_PASS**。公開WebP全34参照はHTTP200・RIFF/WEBP実ファイル確認済。ブラウザは承認済みの一時ファイルだけに書き込み、架空データ・全外部通信遮断の Chromium 28実UI項目 PASS（320/390px、盤面合体・自動匿名・順位・表示名変更・他アカウント遮断・先生一覧）。さらに最新main42d5c8a上の実理科ホーム→学校版、先生ログイン画面→先生専用、320pxの盤面固定/順位表示、旧リンク分離をChromium 9項目PASS。
- 本番データの読み書き、既存ゲームSites変更、実在の生徒アカウント操作はなし。
