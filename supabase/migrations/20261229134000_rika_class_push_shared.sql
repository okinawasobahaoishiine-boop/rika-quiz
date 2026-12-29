-- Share explicitly enabled existing study notification subscriptions; no new subscription or opt-in.
begin;
do $$ begin
 if exists(select 1 from public.rika_class_push_subscriptions) then raise exception 'legacy separate subscriptions exist; migration requires review'; end if;
 if exists(select 1 from public.rika_class_push_requests where cancelled_at is null) then raise exception 'active requests; migration requires review'; end if;
 if exists(select 1 from public.rika_class_push_delivery where state in ('pending','leased')) then raise exception 'in-flight delivery; migration requires review'; end if;
end $$;
-- Disable legacy client-side separate registration RPCs; retain tables/history.
revoke execute on function public.rika_class_push_status(text,uuid),public.rika_class_push_enable(text,text,text,uuid),public.rika_class_push_disable(text) from authenticated;
-- Teacher sees only aggregate permission/delivery counts, never subscription endpoints.
create or replace function public.rika_teacher_class_push_info(p_notice uuid)
returns table(requested boolean,consented_count integer,sent_count integer,failed_count integer,skipped_count integer)
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or public.is_science_teacher() is distinct from true then raise exception 'teacher required' using errcode='42501'; end if;
 return query select
 exists(select 1 from public.rika_class_push_requests pr where pr.announcement_id=p_notice and pr.cancelled_at is null),
 (select count(*)::int from public.rika_announcement_recipients r join public.rika_study_reminders s on s.user_id=r.student_id and s.enabled where r.announcement_id=p_notice),
 (select count(*)::int from public.rika_class_push_delivery d where d.announcement_id=p_notice and d.state='sent'),
 (select count(*)::int from public.rika_class_push_delivery d where d.announcement_id=p_notice and d.state='failed'),
 (select count(*)::int from public.rika_class_push_delivery d where d.announcement_id=p_notice and d.state='skipped')
 where exists(select 1 from public.rika_grade_announcements a where a.id=p_notice);
end
$$;
create or replace function public.rika_teacher_class_push_request(p_notice uuid,p_expected_count integer)
returns boolean language plpgsql security definer set search_path='' as $$
declare n integer;
begin
 if auth.uid() is null or public.is_science_teacher() is distinct from true then raise exception 'teacher required' using errcode='42501'; end if;
 if not exists(select 1 from public.rika_grade_announcements a where a.id=p_notice and a.revoked_at is null and a.popup_until>clock_timestamp()) then raise exception 'notice expired or cancelled' using errcode='22023'; end if;
 select count(*)::int into n from public.rika_announcement_recipients r join public.rika_study_reminders s on s.user_id=r.student_id and s.enabled where r.announcement_id=p_notice;
 if p_expected_count is null or p_expected_count<>n then raise exception 'consent_count_changed' using errcode='22023'; end if;
 insert into public.rika_class_push_requests(announcement_id,requested_by)
 values(p_notice,auth.uid()) on conflict(announcement_id) do update set requested_by=excluded.requested_by,cancelled_at=null,requested_at=clock_timestamp();
 return true;
end
$$;
create or replace function public.rika_teacher_class_push_cancel(p_notice uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or public.is_science_teacher() is distinct from true then raise exception 'teacher required' using errcode='42501'; end if;
 update public.rika_class_push_requests pr set cancelled_at=coalesce(pr.cancelled_at,clock_timestamp()) where pr.announcement_id=p_notice;
 return found;
end
$$;
revoke all on function public.rika_teacher_class_push_info(uuid),public.rika_teacher_class_push_request(uuid,integer),public.rika_teacher_class_push_cancel(uuid) from public,anon,authenticated;
grant execute on function public.rika_teacher_class_push_info(uuid),public.rika_teacher_class_push_request(uuid,integer),public.rika_teacher_class_push_cancel(uuid) to authenticated;

-- Service-role only: lease pending notices only during their existing scheduled window.
-- A push is not an in-app popup receipt, and never marks the notice read.
create or replace function public.rika_claim_class_pushes()
returns table(notice_id uuid,user_id uuid,endpoint text,p256dh text,auth text,popup_text text,popup_until timestamptz,claim_token uuid,consent_token uuid)
language plpgsql security definer set search_path='' as $$
begin
 insert into public.rika_class_push_delivery(announcement_id,student_id)
 select r.announcement_id,r.student_id from public.rika_announcement_recipients r
 join public.rika_grade_announcements a on a.id=r.announcement_id
 join public.rika_class_push_requests pr on pr.announcement_id=a.id and pr.cancelled_at is null
 join public.rika_study_reminders s on s.user_id=r.student_id and s.enabled
 where a.revoked_at is null and a.available_from<=clock_timestamp() and a.popup_until>clock_timestamp()
 on conflict do nothing;
 -- An expired/cancelled notice or withdrawn consent may leave a lease. Only
 -- settle an expired lease; a live in-flight send must still be able to record completion.
 update public.rika_class_push_delivery d set state='skipped',finished_at=clock_timestamp()
 where (d.state='pending' or (d.state='leased' and d.lease_until<=clock_timestamp()))
 and not exists(
  select 1 from public.rika_grade_announcements a
  join public.rika_class_push_requests pr on pr.announcement_id=a.id and pr.cancelled_at is null
  join public.rika_study_reminders s on s.user_id=d.student_id and s.enabled
  where a.id=d.announcement_id and a.revoked_at is null and a.popup_until>clock_timestamp()
 );
 -- Once an attempt budget is exhausted, terminal status prevents another send.
 update public.rika_class_push_delivery d set state='failed',finished_at=clock_timestamp()
 where d.state='leased' and d.lease_until<=clock_timestamp() and d.attempts>=3;
 return query
 with candidates as (
  select d.announcement_id,d.student_id,s.endpoint from public.rika_class_push_delivery d
  join public.rika_grade_announcements a on a.id=d.announcement_id
  join public.rika_class_push_requests pr on pr.announcement_id=a.id and pr.cancelled_at is null
  join public.rika_study_reminders s on s.user_id=d.student_id and s.enabled
  where a.revoked_at is null and a.available_from<=clock_timestamp() and a.popup_until>clock_timestamp()
   and d.attempts<3 and ((d.state='pending' and d.next_try<=clock_timestamp()) or (d.state='leased' and d.lease_until<=clock_timestamp()))
  order by a.available_from,d.student_id limit 50 for update of d skip locked
 ), claimed as (
  update public.rika_class_push_delivery d set state='leased',attempts=d.attempts+1,claim_token=gen_random_uuid(),lease_until=clock_timestamp()+interval '2 minutes',claimed_endpoint=c.endpoint
  from candidates c where d.announcement_id=c.announcement_id and d.student_id=c.student_id
  returning d.announcement_id,d.student_id,d.claim_token,d.claimed_endpoint
 )
 select c.announcement_id,c.student_id,s.endpoint,s.p256dh,s.auth,a.popup_text,a.popup_until,c.claim_token,md5(s.p256dh||':'||s.auth)::uuid
 from claimed c join public.rika_grade_announcements a on a.id=c.announcement_id
 join public.rika_study_reminders s on s.user_id=c.student_id and s.endpoint=c.claimed_endpoint;
end
$$;
create or replace function public.rika_class_push_still_current(p_notice uuid,p_student uuid,p_claim uuid,p_endpoint text,p_token uuid)
returns boolean language sql security definer set search_path='' as $$
 select exists(select 1 from public.rika_class_push_delivery d
 join public.rika_grade_announcements a on a.id=d.announcement_id
 join public.rika_class_push_requests pr on pr.announcement_id=a.id and pr.cancelled_at is null
 join public.rika_study_reminders s on s.user_id=d.student_id
 where d.announcement_id=p_notice and d.student_id=p_student and d.claim_token=p_claim and d.state='leased' and d.lease_until>clock_timestamp()
 and d.claimed_endpoint=p_endpoint and s.enabled and s.endpoint=p_endpoint and md5(s.p256dh||':'||s.auth)::uuid=p_token
 and a.revoked_at is null and a.available_from<=clock_timestamp() and a.popup_until>clock_timestamp())
$$;
create or replace function public.rika_class_push_complete(p_notice uuid,p_student uuid,p_claim uuid,p_result text)
returns boolean language plpgsql security definer set search_path='' as $$
declare d public.rika_class_push_delivery%rowtype;
begin
 if p_result is null or p_result not in ('sent','retry','expired','skipped') then raise exception 'invalid result'; end if;
 select * into d from public.rika_class_push_delivery x where x.announcement_id=p_notice and x.student_id=p_student and x.claim_token=p_claim and x.state='leased' for update;
 if not found then return false; end if;
 -- A rejected endpoint ends this announcement attempt; the existing daily reminder
 -- system remains authoritative for updating its subscription state.
 update public.rika_class_push_delivery x
 set state=case when p_result='sent' then 'sent' when p_result in ('expired','skipped') then 'skipped' when d.attempts<3 then 'pending' else 'failed' end,
 next_try=clock_timestamp()+interval '1 minute',
 finished_at=case when p_result='retry' and d.attempts<3 then null else clock_timestamp() end,
 claim_token=null,lease_until=null
 where x.announcement_id=p_notice and x.student_id=p_student;
 return true;
end
$$;
revoke all on function public.rika_claim_class_pushes(),public.rika_class_push_still_current(uuid,uuid,uuid,text,uuid),public.rika_class_push_complete(uuid,uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.rika_claim_class_pushes(),public.rika_class_push_still_current(uuid,uuid,uuid,text,uuid),public.rika_class_push_complete(uuid,uuid,uuid,text) to service_role;
commit;
