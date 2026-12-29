-- Do NOT apply until separate opt-in UI + Edge Function is deployed and tested.
-- Reuse the already configured Vault/cron secret without exposing it.
-- Never re-enable daily-study subscription or change its schedule.
select cron.schedule('rika-class-announcements','* * * * *',$job$
 select net.http_post(
 url:='https://kjlmgrnrhzfwcpuytxdm.supabase.co/functions/v1/rika-class-announcements',
 headers:=jsonb_build_object('Content-Type','application/json','x-rika-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name='rika_reminder_cron_secret' limit 1)),
 body:='{}'::jsonb,timeout_milliseconds:=30000)
 where exists(
 select 1 from public.rika_announcement_recipients r join public.rika_grade_announcements a on a.id=r.announcement_id
 join public.rika_class_push_requests pr on pr.announcement_id=a.id and pr.cancelled_at is null
 join public.rika_class_push_subscriptions s on s.user_id=r.student_id and s.enabled
 left join public.rika_class_push_delivery d on d.announcement_id=r.announcement_id and d.student_id=r.student_id
 where a.revoked_at is null and a.available_from<=now() and a.popup_until>now()
 and (d.announcement_id is null or (d.attempts<3 and ((d.state='pending' and d.next_try<=now()) or (d.state='leased' and d.lease_until<=now()))))
 ) or exists(
 select 1 from public.rika_class_push_delivery d
 join public.rika_grade_announcements a on a.id=d.announcement_id
 left join public.rika_class_push_requests pr on pr.announcement_id=a.id
 left join public.rika_class_push_subscriptions s on s.user_id=d.student_id
 where (d.state='pending' or (d.state='leased' and d.lease_until<=now()))
 and (a.revoked_at is not null or a.popup_until<=now() or pr.announcement_id is null or pr.cancelled_at is not null or not coalesce(s.enabled,false)
      or (d.state='leased' and d.attempts>=3))
 );
$job$);
