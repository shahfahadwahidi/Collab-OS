create or replace function public.process_upcoming_deadline_notifications() returns integer
language plpgsql
security definer
set search_path = public, private, pg_catalog
as $$
declare
  inserted_count integer := 0;
begin
  insert into public.notifications(profile_id, type, title, body)
  select cp.profile_id,
    'deadline_upcoming',
    'Upcoming deliverable deadline',
    format('%s is due within 48 hours.', d.title)
  from public.deliverables d
  join public.agreements a on a.id = d.agreement_id
  join public.creator_profiles cp on cp.id = a.creator_profile_id
  where d.due_at > timezone('utc', now())
    and d.due_at <= timezone('utc', now()) + interval '48 hours'
    and d.status not in ('approved', 'rejected')
    and not exists (
      select 1 from public.notifications n
      where n.profile_id = cp.profile_id
        and n.type = 'deadline_upcoming'
        and n.body = format('%s is due within 48 hours.', d.title)
        and n.created_at > timezone('utc', now()) - interval '24 hours'
    );
  get diagnostics inserted_count = row_count;
  return inserted_count;
end;
$$;
revoke all on function public.process_upcoming_deadline_notifications() from public, anon, authenticated;
grant execute on function public.process_upcoming_deadline_notifications() to service_role;
