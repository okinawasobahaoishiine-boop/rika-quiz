-- Candidate only: new tables and RPCs, no actual announcement is created.
begin;
create table if not exists public.rika_grade_announcements (
 id uuid primary key,
 created_by uuid not null,
 target_grade text not null check(target_grade in ('中1','中2','中3')),
 title text not null check(char_length(title) between 1 and 80),
 popup_text text not null check(char_length(popup_text) between 1 and 140),
 detail_text text not null check(char_length(detail_text) between 1 and 4000),
 study_action text not null default 'none' check(study_action in ('none','one_answer','written','both')),
 created_at timestamptz not null default clock_timestamp(),
 available_from timestamptz not null,
 popup_until timestamptz not null check(popup_until>available_from),
 revoked_at timestamptz
);
create table if not exists public.rika_announcement_recipients (
 announcement_id uuid not null references public.rika_grade_announcements(id) on delete cascade,
 student_id uuid not null references auth.users(id) on delete cascade,
 popup_shown_at timestamptz,
 seen_at timestamptz,
 primary key(announcement_id,student_id)
);
create index if not exists rika_announcement_recipient_student on public.rika_announcement_recipients(student_id,announcement_id);
alter table public.rika_grade_announcements enable row level security;
alter table public.rika_announcement_recipients enable row level security;
-- No table policies or client grants; only narrow RPCs below access these rows.
revoke all on table public.rika_grade_announcements,public.rika_announcement_recipients from public,anon,authenticated;

-- The grade is looked up in the existing server-side registered roster; never from a student's request.
create or replace function public.rika_teacher_announcement_count(p_grade text)
returns integer language plpgsql security definer set search_path='' as $$
declare n integer; caller uuid:=auth.uid();
begin
 if caller is null or public.is_science_teacher() is distinct from true then raise exception 'teacher required' using errcode='42501'; end if;
 if p_grade is null or p_grade not in ('中1','中2','中3') then raise exception 'invalid grade' using errcode='22023'; end if;
 select count(*)::integer into n from public.student_profiles p
 join auth.users u on u.id=p.id
 where p.school_grade=p_grade and nullif(btrim(p.display_name),'') is not null
 and p.id<>caller and coalesce(u.is_anonymous,false);
 return n;
end
$$;
-- A recipient snapshot prevents after-the-fact grade switching from opening a past message.
-- Idempotency ID means retry after a dropped response cannot duplicate an announcement.
create or replace function public.rika_teacher_announcement_send(
 p_id uuid,p_grade text,p_title text,p_popup text,p_detail text,p_action text,p_available_from timestamptz,p_popup_until timestamptz,p_expected_count integer
) returns table(announcement_id uuid,recipient_count integer)
language plpgsql security definer set search_path='' as $$
declare caller uuid:=auth.uid(); n integer; existing public.rika_grade_announcements%rowtype;
begin
 if caller is null or public.is_science_teacher() is distinct from true then raise exception 'teacher required' using errcode='42501'; end if;
 p_title:=btrim(p_title); p_popup:=btrim(p_popup); p_detail:=btrim(p_detail);
 if p_id is null or p_grade is null or p_grade not in ('中1','中2','中3') or
 coalesce(char_length(p_title),0) not between 1 and 80 or
 coalesce(char_length(p_popup),0) not between 1 and 140 or
 coalesce(char_length(p_detail),0) not between 1 and 4000 or
 p_action is null or p_action not in ('none','one_answer','written','both') or p_available_from is null or p_popup_until is null or
 p_expected_count is null or p_expected_count<=0
 then raise exception 'invalid announcement' using errcode='22023'; end if;
 -- Serialize concurrent retries of the same request; no duplicate send under a double tap.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_id::text,0));
 select a.* into existing from public.rika_grade_announcements a where a.id=p_id;
 if found then
   if existing.created_by<>caller or existing.target_grade<>p_grade or existing.title<>p_title or
      existing.popup_text<>p_popup or existing.detail_text<>p_detail or existing.study_action<>p_action or
      existing.available_from<>p_available_from or existing.popup_until<>p_popup_until then raise exception 'request ID conflict' using errcode='22023'; end if;
   select count(*)::integer into n from public.rika_announcement_recipients r where r.announcement_id=p_id;
   return query select p_id,n; return;
 end if;
 if p_available_from<clock_timestamp()-interval '10 minutes' or p_available_from>clock_timestamp()+interval '7 days' or p_popup_until<=clock_timestamp() or p_popup_until<=p_available_from or p_popup_until>p_available_from+interval '24 hours' then
   raise exception 'invalid popup expiry' using errcode='22023'; end if;
 insert into public.rika_grade_announcements(id,created_by,target_grade,title,popup_text,detail_text,study_action,available_from,popup_until)
 values(p_id,caller,p_grade,p_title,p_popup,p_detail,p_action,p_available_from,p_popup_until);
 insert into public.rika_announcement_recipients(announcement_id,student_id)
 select p_id,p.id from public.student_profiles p join auth.users u on p.id=u.id
 where p.school_grade=p_grade and nullif(btrim(p.display_name),'') is not null
 and p.id<>caller and coalesce(u.is_anonymous,false);
 get diagnostics n=row_count;
 -- Refuse stale recipient count, with the entire transaction rolled back.
 if n<>p_expected_count or n=0 then raise exception 'recipient_count_changed' using errcode='22023'; end if;
 return query select p_id,n;
end
$$;
create or replace function public.rika_teacher_announcement_list()
returns table(id uuid,target_grade text,title text,popup_text text,detail_text text,study_action text,created_at timestamptz,available_from timestamptz,popup_until timestamptz,revoked_at timestamptz,recipient_count integer,popup_count integer,seen_count integer)
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or public.is_science_teacher() is distinct from true then raise exception 'teacher required' using errcode='42501'; end if;
 return query
 select a.id,a.target_grade,a.title,a.popup_text,a.detail_text,a.study_action,a.created_at,a.available_from,a.popup_until,a.revoked_at,
 count(r.student_id)::integer,count(r.popup_shown_at)::integer,count(r.seen_at)::integer
 from public.rika_grade_announcements a left join public.rika_announcement_recipients r on r.announcement_id=a.id
 group by a.id order by a.available_from desc,a.id desc limit 100;
end
$$;
create or replace function public.rika_teacher_announcement_revoke(p_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or public.is_science_teacher() is distinct from true then raise exception 'teacher required' using errcode='42501'; end if;
 update public.rika_grade_announcements a set revoked_at=coalesce(a.revoked_at,clock_timestamp()) where a.id=p_id;
 return found;
end
$$;
-- Student list: recipient-only, no student IDs, names, grades, counts of other recipients or arbitrary URLs.
create or replace function public.rika_student_announcement_list()
returns table(id uuid,title text,detail_text text,study_action text,created_at timestamptz,seen_at timestamptz)
language sql security definer set search_path='' as $$
 select a.id,a.title,a.detail_text,a.study_action,a.available_from,r.seen_at
 from public.rika_announcement_recipients r join public.rika_grade_announcements a on a.id=r.announcement_id
 where r.student_id=auth.uid() and a.revoked_at is null and a.available_from<=clock_timestamp()
 order by a.available_from desc,a.id desc limit 100
$$;
-- Claim atomically across devices; never mark an item read just because its popup was issued.
create or replace function public.rika_student_announcement_claim()
returns table(id uuid,title text,popup_text text)
language sql security definer set search_path='' as $$
 with candidate as (
 select r.announcement_id from public.rika_announcement_recipients r
 join public.rika_grade_announcements a on a.id=r.announcement_id
 where r.student_id=auth.uid() and r.popup_shown_at is null and r.seen_at is null
 and a.revoked_at is null and a.available_from<=clock_timestamp() and a.popup_until>clock_timestamp()
 order by a.available_from desc,a.id desc limit 1 for update of r skip locked
 ), updated as (
 update public.rika_announcement_recipients r set popup_shown_at=clock_timestamp()
 from candidate c where r.announcement_id=c.announcement_id and r.student_id=auth.uid()
 returning r.announcement_id
 )
 select a.id,a.title,a.popup_text from updated u
 join public.rika_grade_announcements a on a.id=u.announcement_id where a.revoked_at is null
$$;
create or replace function public.rika_student_announcement_seen(p_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 update public.rika_announcement_recipients r
 set seen_at=coalesce(r.seen_at,clock_timestamp())
 where r.student_id=auth.uid() and r.announcement_id=p_id
 and exists(select 1 from public.rika_grade_announcements a where a.id=p_id and a.revoked_at is null and a.available_from<=clock_timestamp());
 return found;
end
$$;

revoke all on function public.rika_teacher_announcement_count(text),public.rika_teacher_announcement_send(uuid,text,text,text,text,text,timestamptz,timestamptz,integer),public.rika_teacher_announcement_list(),public.rika_teacher_announcement_revoke(uuid),public.rika_student_announcement_list(),public.rika_student_announcement_claim(),public.rika_student_announcement_seen(uuid) from public,anon,authenticated;
grant execute on function public.rika_teacher_announcement_count(text),public.rika_teacher_announcement_send(uuid,text,text,text,text,text,timestamptz,timestamptz,integer),public.rika_teacher_announcement_list(),public.rika_teacher_announcement_revoke(uuid),public.rika_student_announcement_list(),public.rika_student_announcement_claim(),public.rika_student_announcement_seen(uuid) to authenticated;
commit;
