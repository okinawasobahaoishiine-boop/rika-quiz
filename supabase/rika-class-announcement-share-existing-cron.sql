-- One-time update for the already installed class-only cron.
-- Does not read out credentials or alter the daily notification job.
do $shared_cron$
declare j record; new_command text;
begin
 if (select count(*) from cron.job where jobname='rika-class-announcements')<>1 then raise exception 'class cron not unique'; end if;
 if exists(select 1 from public.rika_class_push_subscriptions) or exists(select 1 from public.rika_class_push_requests where cancelled_at is null)
    or exists(select 1 from public.rika_class_push_delivery where state in ('pending','leased')) then raise exception 'review active delivery before altering cron'; end if;
 select jobid,command into strict j from cron.job where jobname='rika-class-announcements';
 if (length(j.command)-length(replace(j.command,'public.rika_class_push_subscriptions','')))/length('public.rika_class_push_subscriptions')<>2 or
    position('rika_reminder_cron_secret' in j.command)=0 or position('Authorization' in j.command)=0 or position('apikey' in j.command)=0 or 
    position('/functions/v1/rika-class-announcements' in j.command)=0 then raise exception 'unexpected cron command'; end if;
 new_command:=replace(j.command,'public.rika_class_push_subscriptions','public.rika_study_reminders');
 perform cron.alter_job(j.jobid,command:=new_command);
end;
$shared_cron$;
