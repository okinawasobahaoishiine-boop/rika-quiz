-- Only after integrated opt-in UI and isolated Edge are ready, and after empty
-- server smoke test. Keep the new Edge's legacy JWT verification ON.
-- Replace the placeholder only with this project's PUBLIC legacy anon JWT
-- (role=anon). Never use a service-role JWT or copy a private signing key here.
-- The public legacy anon token is not a private credential, but avoid displaying it.
-- Never alter the existing daily study reminder schedule.
do $schedule$
declare
  anon_jwt text := '__RIKA_LEGACY_ANON_JWT__';
  encoded_payload text;
  payload jsonb;
begin
  if anon_jwt !~ '^eyJ[A-Za-z0-9_-]+[.][A-Za-z0-9_-]+[.][A-Za-z0-9_-]+$' then
    raise exception 'A real public legacy anon JWT is required';
  end if;
  encoded_payload:=translate(split_part(anon_jwt,'.',2),'-_','+/');
  payload:=convert_from(decode(encoded_payload||repeat('=',(4-length(encoded_payload)%4)%4),'base64'),'UTF8')::jsonb;
  if payload->>'role' is distinct from 'anon' or payload->>'ref' is distinct from 'kjlmgrnrhzfwcpuytxdm'
     or coalesce((payload->>'exp')::bigint,0)<=extract(epoch from now()) then
    raise exception 'Invalid public anon role, project, or expiration';
  end if;
  if (select count(*) from vault.decrypted_secrets where name='rika_reminder_cron_secret' and length(decrypted_secret)>=32)<>1 then
    raise exception 'Required cron secret unavailable';
  end if;
  if exists(select 1 from cron.job where jobname='rika-class-announcements')
     or exists(select 1 from public.rika_class_push_subscriptions)
     or exists(select 1 from public.rika_class_push_requests)
     or exists(select 1 from public.rika_class_push_delivery) then
    raise exception 'Existing class push job, subscriptions, requests, or deliveries: review before enabling';
  end if;
  perform cron.schedule('rika-class-announcements','* * * * *',format($job$
 select net.http_post(
 url:='https://kjlmgrnrhzfwcpuytxdm.supabase.co/functions/v1/rika-class-announcements',
 headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||%L,'apikey',%L,'x-rika-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name='rika_reminder_cron_secret' limit 1)),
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
$job$,anon_jwt,anon_jwt));
end;
$schedule$;
