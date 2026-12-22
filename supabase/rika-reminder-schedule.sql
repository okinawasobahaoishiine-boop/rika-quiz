-- Run only after the Edge Function is deployed and RIKA_CRON_SECRET is in both
-- the function's environment and Supabase Vault as rika_reminder_cron_secret.
-- No notifications are sent without enabled rows.
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('rika-study-reminders', '* * * * *', $job$
 select net.http_post(
   url := 'https://kjlmgrnrhzfwcpuytxdm.supabase.co/functions/v1/rika-reminders',
   headers := jsonb_build_object('Content-Type','application/json','x-rika-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name='rika_reminder_cron_secret' limit 1)),
   body := '{}'::jsonb,
   timeout_milliseconds := 30000
 )
 where exists (
  select 1 from public.rika_study_reminders
  where enabled and last_attempt_day is distinct from (now() at time zone 'Asia/Tokyo')::date
  and reminder_time<=(now() at time zone 'Asia/Tokyo')::time
  and reminder_time>=greatest((now() at time zone 'Asia/Tokyo')::date::timestamp,(now() at time zone 'Asia/Tokyo')-interval '5 minutes')::time
 );
$job$);
