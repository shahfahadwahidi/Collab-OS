create type public.verification_source as enum ('self_reported', 'platform_verified', 'third_party_verified');
create type public.report_status as enum ('open', 'under_review', 'resolved', 'dismissed');
create type public.dispute_status as enum ('open', 'under_review', 'resolved', 'dismissed');
create type public.suspension_status as enum ('active', 'expired', 'revoked');

create table public.profile_trust_indicators (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  indicator_type text not null check (indicator_type in ('identity', 'business', 'audience_metrics', 'payment_completion', 'feedback', 'completed_collaborations', 'on_time_delivery', 'dispute_history')),
  value_numeric numeric,
  value_text text,
  source public.verification_source not null default 'self_reported',
  evidence_reference text,
  verified_at timestamptz,
  verified_by uuid references public.profiles(id),
  is_public boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check (value_numeric is not null or value_text is not null),
  check ((source = 'self_reported' and verified_at is null and verified_by is null) or source <> 'self_reported')
);
alter table public.profile_trust_indicators enable row level security;
create index profile_trust_profile_idx on public.profile_trust_indicators(profile_id, indicator_type);
create policy "public trust indicators" on public.profile_trust_indicators for select to authenticated using (is_public and exists (select 1 from public.profiles where id = profile_id and is_public));
create policy "own self reported indicators" on public.profile_trust_indicators for insert to authenticated with check (profile_id = (select auth.uid()) and source = 'self_reported');
create policy "own self reported updates" on public.profile_trust_indicators for update to authenticated using (profile_id = (select auth.uid()) and source = 'self_reported') with check (profile_id = (select auth.uid()) and source = 'self_reported');

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id),
  target_profile_id uuid references public.profiles(id),
  target_campaign_id uuid references public.campaigns(id),
  target_deliverable_id uuid references public.deliverables(id),
  category text not null check (category in ('fraud', 'harassment', 'misrepresentation', 'copyright', 'unsafe_content', 'payment', 'other')),
  description text not null check (char_length(description) between 10 and 5000),
  status public.report_status not null default 'open',
  resolution text,
  resolved_by uuid references public.profiles(id),
  resolved_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check (target_profile_id is not null or target_campaign_id is not null or target_deliverable_id is not null)
);
alter table public.reports enable row level security;
create policy "reporter reads own reports" on public.reports for select to authenticated using (reporter_id = (select auth.uid()));
create policy "authenticated users file reports" on public.reports for insert to authenticated with check (reporter_id = (select auth.uid()));

create table public.disputes (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  opened_by uuid not null references public.profiles(id),
  subject text not null check (char_length(subject) between 3 and 200),
  description text not null check (char_length(description) between 10 and 5000),
  status public.dispute_status not null default 'open',
  resolution text,
  resolved_by uuid references public.profiles(id),
  resolved_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);
alter table public.disputes enable row level security;
create policy "collaboration participants read disputes" on public.disputes for select to authenticated using (public.is_campaign_brand(campaign_id) or public.is_campaign_creator(campaign_id) or opened_by = (select auth.uid()));
create policy "collaboration participants open disputes" on public.disputes for insert to authenticated with check (opened_by = (select auth.uid()) and (public.is_campaign_brand(campaign_id) or public.is_campaign_creator(campaign_id)));

create table public.account_suspensions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  status public.suspension_status not null default 'active',
  reason text not null check (char_length(reason) between 10 and 2000),
  evidence_reference text,
  starts_at timestamptz not null default timezone('utc', now()),
  ends_at timestamptz,
  created_by uuid not null references public.profiles(id),
  revoked_at timestamptz,
  revoked_by uuid references public.profiles(id),
  created_at timestamptz not null default timezone('utc', now()),
  check (ends_at is null or ends_at > starts_at)
);
alter table public.account_suspensions enable row level security;
create policy "users read own suspensions" on public.account_suspensions for select to authenticated using (profile_id = (select auth.uid()));

create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.profiles(id),
  action text not null,
  target_type text not null,
  target_id uuid,
  before_state jsonb,
  after_state jsonb,
  reason text not null,
  created_at timestamptz not null default timezone('utc', now())
);
alter table public.admin_audit_logs enable row level security;
create policy "admins read audit logs" on public.admin_audit_logs for select to authenticated using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

alter table public.campaign_metrics add column if not exists source_type public.verification_source not null default 'self_reported';
alter table public.campaign_metrics add column if not exists conversions bigint check (conversions is null or conversions >= 0);
alter table public.campaign_metrics add column if not exists verified_at timestamptz;
alter table public.campaign_metrics add column if not exists verified_by uuid references public.profiles(id);
create or replace function public.validate_metric_provenance() returns trigger language plpgsql set search_path = public, pg_catalog as $$ begin if new.source_type = 'self_reported' then new.verified_at := null; new.verified_by := null; end if; return new; end $$;
create trigger campaign_metrics_provenance before insert or update on public.campaign_metrics for each row execute function public.validate_metric_provenance();

create or replace view public.creator_trust_summaries with (security_invoker = true) as
select cp.id as creator_profile_id, cp.profile_id, p.display_name,
  count(distinct case when a.status = 'completed' then a.id end)::integer as completed_collaborations,
  case when count(d.id) = 0 then null else round(100.0 * count(d.id) filter (where d.status = 'approved' and (d.due_at is null or d.updated_at <= d.due_at)) / count(d.id), 1) end as on_time_delivery_percent,
  coalesce(jsonb_agg(distinct jsonb_build_object('type', ti.indicator_type, 'valueNumeric', ti.value_numeric, 'valueText', ti.value_text, 'source', ti.source)) filter (where ti.id is not null and ti.is_public), '[]'::jsonb) as indicators
from public.creator_profiles cp join public.profiles p on p.id = cp.profile_id
left join public.agreements a on a.creator_profile_id = cp.id
left join public.deliverables d on d.agreement_id = a.id
left join public.profile_trust_indicators ti on ti.profile_id = p.id
where p.is_public group by cp.id, cp.profile_id, p.display_name;

create or replace function private.is_admin() returns boolean language sql stable security definer set search_path = public, pg_catalog as $$ select (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'; $$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

create or replace function public.admin_verify_indicator(target_profile_id uuid, target_indicator_type text, numeric_value numeric default null, text_value text default null, evidence text default null, make_public boolean default false) returns public.profile_trust_indicators language plpgsql security invoker set search_path = public, pg_catalog as $$ declare result public.profile_trust_indicators; begin if not private.is_admin() then raise exception 'Admin access required'; end if; insert into public.profile_trust_indicators(profile_id, indicator_type, value_numeric, value_text, source, evidence_reference, verified_at, verified_by, is_public) values (target_profile_id, target_indicator_type, numeric_value, text_value, 'third_party_verified', evidence, timezone('utc', now()), (select auth.uid()), make_public) returning * into result; insert into public.admin_audit_logs(actor_id, action, target_type, target_id, after_state, reason) values ((select auth.uid()), 'verify_trust_indicator', 'profile', target_profile_id, to_jsonb(result), coalesce(evidence, 'Verified by administrator')); return result; end $$;
grant execute on function public.admin_verify_indicator(uuid, text, numeric, text, text, boolean) to authenticated;

create or replace function public.admin_resolve_report(target_report_id uuid, next_status public.report_status, resolution_text text) returns public.reports language plpgsql security invoker set search_path = public, pg_catalog as $$ declare result public.reports; begin if not private.is_admin() then raise exception 'Admin access required'; end if; update public.reports set status = next_status, resolution = resolution_text, resolved_by = (select auth.uid()), resolved_at = timezone('utc', now()) where id = target_report_id returning * into result; if result.id is null then raise exception 'Report not found'; end if; insert into public.admin_audit_logs(actor_id, action, target_type, target_id, after_state, reason) values ((select auth.uid()), 'resolve_report', 'report', target_report_id, to_jsonb(result), resolution_text); return result; end $$;
grant execute on function public.admin_resolve_report(uuid, public.report_status, text) to authenticated;

create or replace function public.admin_moderate_campaign(target_campaign_id uuid, next_status public.campaign_status, moderation_reason text) returns public.campaigns language plpgsql security invoker set search_path = public, pg_catalog as $$ declare before_row public.campaigns; result public.campaigns; begin if not private.is_admin() then raise exception 'Admin access required'; end if; select * into before_row from public.campaigns where id = target_campaign_id; update public.campaigns set status = next_status where id = target_campaign_id returning * into result; if result.id is null then raise exception 'Campaign not found'; end if; insert into public.admin_audit_logs(actor_id, action, target_type, target_id, before_state, after_state, reason) values ((select auth.uid()), 'moderate_campaign', 'campaign', target_campaign_id, to_jsonb(before_row), to_jsonb(result), moderation_reason); return result; end $$;
grant execute on function public.admin_moderate_campaign(uuid, public.campaign_status, text) to authenticated;

create or replace function public.admin_suspend_account(target_profile_id uuid, suspension_reason text, evidence text default null, ends_at_value timestamptz default null) returns public.account_suspensions language plpgsql security invoker set search_path = public, pg_catalog as $$ declare result public.account_suspensions; begin if not private.is_admin() then raise exception 'Admin access required'; end if; insert into public.account_suspensions(profile_id, reason, evidence_reference, ends_at, created_by) values (target_profile_id, suspension_reason, evidence, ends_at_value, (select auth.uid())) returning * into result; insert into public.admin_audit_logs(actor_id, action, target_type, target_id, after_state, reason) values ((select auth.uid()), 'suspend_account', 'profile', target_profile_id, to_jsonb(result), suspension_reason); return result; end $$;
grant execute on function public.admin_suspend_account(uuid, text, text, timestamptz) to authenticated;

drop policy if exists "brand metrics write" on public.campaign_metrics;
create policy "brand metrics write with provenance" on public.campaign_metrics for insert to authenticated with check (public.is_campaign_brand(campaign_id) and source_type = 'self_reported' and verified_at is null and verified_by is null);
create policy "admins manage verified metrics" on public.campaign_metrics for all to authenticated using (private.is_admin()) with check (private.is_admin());
