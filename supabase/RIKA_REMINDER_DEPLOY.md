# 理科アプリ・定時通知
本番はまだ変更しない。管理画面にログインしてから次の順で実施する。
1. 既存の Supabase プロジェクトで管理権限・無料枠を確認。新規契約なし。
2. migration SQL をレビューし、空の新規通知用テーブルのみ作る。学習記録テーブルは変更しない。
3. VAPID 鍵ペアと32バイト以上のランダムな cron secret を作成。秘密鍵/secret は Supabase の Edge Function secrets と Vault にのみ格納し、公開リポジトリには入れない。
4. rika-reminders Edge Function を deploy。ゲートウェイ JWT 検証は off にし、GET は公開鍵のみ、POST は長い secret で拒否制御。未認証 POST が403、GET が公開鍵だけを返すことを確認。DB の claimant は service_role のみ。
5. schedule SQL を実行（毎分、対象がある時だけ呼ぶ）。enabled=false の状態でテストし、ユーザー本人が同意したテスト端末1台で許可、時刻設定、アプリを閉じる、通知受信、タップ、停止、翌日重複なしを確認してから本番を更新。子どもの個人情報・学習記録は通知に利用しない。
6. 通知設定の公開変更は実機確認後。無償枠・料金条件を確認し、追加課金は別途ユーザー承認が必要。
