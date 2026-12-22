-- New table only. Does not change or read existing learning records.
begin;
create table if not exists public.rika_study_reminders (
  user_id uuid primary key references auth.users(id) on delete cascade,
  endpoint text not null unique check (length(endpoint) between 20 and 2048 and endpoint ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com|[a-z0-9.-]+\.wns\.windows\.com)/'),
  p256dh text not null check (p256dh ~ '^[A-Za-z0-9_-]{80,120}$'),
  auth text not null check (auth ~ '^[A-Za-z0-9_-]{20,40}$'),
  pet text not null default 'deforme' check (pet in ('dragon','deforme','real','cat','dog','shisa','robot')),
  enabled boolean not null default false,
  last_evening_day date,
  last_night_day date,
  created_at timestamptz not null default now()
);
alter table public.rika_study_reminders enable row level security;
revoke all on table public.rika_study_reminders from public, anon, authenticated;
grant select on table public.rika_study_reminders to authenticated;
grant insert (user_id,endpoint,p256dh,auth,pet,enabled) on public.rika_study_reminders to authenticated;
grant update (user_id,endpoint,p256dh,auth,pet,enabled) on public.rika_study_reminders to authenticated;
drop policy if exists rika_reminder_read_own on public.rika_study_reminders;
create policy rika_reminder_read_own on public.rika_study_reminders for select to authenticated using ((select auth.uid())=user_id);
drop policy if exists rika_reminder_insert_own on public.rika_study_reminders;
create policy rika_reminder_insert_own on public.rika_study_reminders for insert to authenticated with check ((select auth.uid())=user_id);
drop policy if exists rika_reminder_update_own on public.rika_study_reminders;
create policy rika_reminder_update_own on public.rika_study_reminders for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
grant all on public.rika_study_reminders to service_role;
create index if not exists rika_reminder_due on public.rika_study_reminders(user_id) where enabled;
-- Fixed, server-side Japan-time slots. Students cannot change them by API.
create or replace function public.rika_reminder_slot(at_time timestamptz)
returns text language sql immutable set search_path = '' as $$
select case
 when (at_time at time zone 'Asia/Tokyo')::time >= time '18:00' and (at_time at time zone 'Asia/Tokyo')::time < time '18:05' then 'evening'
 when (at_time at time zone 'Asia/Tokyo')::time >= time '22:00' and (at_time at time zone 'Asia/Tokyo')::time < time '22:05' then 'night'
 else null end
$$;
revoke all on function public.rika_reminder_slot(timestamptz) from public, anon, authenticated;
grant execute on function public.rika_reminder_slot(timestamptz) to service_role;
create or replace function public.rika_claim_reminders(p_clock timestamptz default now())
returns table(user_id uuid,endpoint text,p256dh text,auth text,pet text,slot text)
language sql security invoker set search_path = '' as $$
 with clock as (select (p_clock at time zone 'Asia/Tokyo')::date as jst_day, public.rika_reminder_slot(p_clock) as slot),
 eligible as (
  select r.user_id from public.rika_study_reminders r cross join clock
  where r.enabled and ((clock.slot='evening' and r.last_evening_day is distinct from clock.jst_day) or
                      (clock.slot='night' and r.last_night_day is distinct from clock.jst_day))
  order by r.user_id limit 100 for update of r skip locked
 ),
 claimed as (
  update public.rika_study_reminders r set
   last_evening_day=case when clock.slot='evening' then clock.jst_day else r.last_evening_day end,
   last_night_day=case when clock.slot='night' then clock.jst_day else r.last_night_day end
  from eligible e cross join clock where r.user_id=e.user_id
  returning r.user_id,r.endpoint,r.p256dh,r.auth,r.pet,clock.slot
 )
 select * from claimed
$$;
revoke all on function public.rika_claim_reminders(timestamptz) from public, anon, authenticated;
grant execute on function public.rika_claim_reminders(timestamptz) to service_role;
commit;
