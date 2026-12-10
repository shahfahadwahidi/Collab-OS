-- CollabOS backend foundation
-- Authorization is based on auth.uid() and database-owned role records.
create extension if not exists pgcrypto;

create schema if not exists private;

create type public.account_type as enum ('brand', 'creator');
create type public.campaign_status as enum ('draft', 'active', 'in_review', 'completed', 'archived');
create type public.application_status as enum ('pending', 'shortlisted', 'accepted', 'rejected', 'withdrawn');
create type public.invitation_status as enum ('pending', 'accepted', 'declined', 'expired');
create type public.offer_status as enum ('draft', 'sent', 'countered', 'accepted', 'declined', 'expired');
create type public.agreement_status as enum ('pending', 'active', 'completed', 'cancelled');
create type public.deliverable_status as enum ('draft', 'submitted', 'in_review', 'changes_requested', 'approved', 'rejected');
create type public.review_status as enum ('pending', 'published', 'hidden');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  account_type public.account_type not null,
  display_name text not null check (char_length(display_name) between 1 and 120),
  avatar_path text,
  bio text check (bio is null or char_length(bio) <= 2000),
  location text check (location is null or char_length(location) <= 160),
  website_url text,
  is_public boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.brands (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  company_name text not null check (char_length(company_name) between 1 and 160),
  industry text,
  company_size text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.creator_profiles (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  niche text not null check (char_length(niche) between 1 and 160),
  audience_summary text,
  follower_count bigint check (follower_count is null or follower_count >= 0),
  engagement_rate numeric(5,2) check (engagement_rate is null or engagement_rate between 0 and 100),
  base_rate numeric(12,2) check (base_rate is null or base_rate >= 0),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  is_available boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.creator_social_accounts (
  id uuid primary key default gen_random_uuid(),
  creator_profile_id uuid not null references public.creator_profiles(id) on delete cascade,
  platform text not null check (platform in ('instagram', 'youtube', 'tiktok', 'x', 'other')),
  handle text not null,
  profile_url text,
  follower_count bigint check (follower_count is null or follower_count >= 0),
  is_verified boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (creator_profile_id, platform)
);

create table public.creator_portfolio_items (
  id uuid primary key default gen_random_uuid(),
  creator_profile_id uuid not null references public.creator_profiles(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  description text,
  media_path text not null,
  media_type text not null default 'image' check (media_type in ('image', 'video', 'document', 'link')),
  external_url text,
  sort_order integer not null default 0,
  is_public boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.campaign_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands(id) on delete cascade,
  category_id uuid references public.campaign_categories(id) on delete set null,
  name text not null check (char_length(name) between 1 and 160),
  brief text not null check (char_length(brief) between 1 and 10000),
  status public.campaign_status not null default 'draft',
  budget_min numeric(12,2) check (budget_min is null or budget_min >= 0),
  budget_max numeric(12,2) check (budget_max is null or budget_max >= 0),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  application_deadline timestamptz,
  campaign_start timestamptz,
  campaign_end timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  check (budget_max is null or budget_min is null or budget_max >= budget_min),
  check (campaign_end is null or campaign_start is null or campaign_end >= campaign_start)
);

create table public.campaign_applications (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  creator_profile_id uuid not null references public.creator_profiles(id) on delete cascade,
  pitch text not null check (char_length(pitch) between 1 and 5000),
  proposed_rate numeric(12,2) check (proposed_rate is null or proposed_rate >= 0),
  status public.application_status not null default 'pending',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (campaign_id, creator_profile_id)
);

create table public.campaign_invitations (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  creator_profile_id uuid not null references public.creator_profiles(id) on delete cascade,
  message text,
  status public.invitation_status not null default 'pending',
  expires_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (campaign_id, creator_profile_id)
);

create table public.collaboration_offers (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  creator_profile_id uuid not null references public.creator_profiles(id) on delete cascade,
  created_by uuid not null references public.profiles(id),
  amount numeric(12,2) not null check (amount >= 0),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  terms jsonb not null default '{}'::jsonb,
  status public.offer_status not null default 'draft',
  parent_offer_id uuid references public.collaboration_offers(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.agreements (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  creator_profile_id uuid not null references public.creator_profiles(id) on delete cascade,
  offer_id uuid unique references public.collaboration_offers(id) on delete restrict,
  status public.agreement_status not null default 'pending',
  terms jsonb not null default '{}'::jsonb,
  signed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (campaign_id, creator_profile_id)
);

create table public.deliverables (
  id uuid primary key default gen_random_uuid(),
  agreement_id uuid not null references public.agreements(id) on delete cascade,
  submitted_by uuid not null references public.profiles(id),
  title text not null check (char_length(title) between 1 and 160),
  description text,
  media_path text,
  external_url text,
  due_at timestamptz,
  status public.deliverable_status not null default 'draft',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.content_reviews (
  id uuid primary key default gen_random_uuid(),
  deliverable_id uuid not null references public.deliverables(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id),
  status public.deliverable_status not null,
  feedback text,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  sender_id uuid not null references public.profiles(id),
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default timezone('utc', now())
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  read_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table public.campaign_metrics (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  metric_date date not null,
  impressions bigint check (impressions is null or impressions >= 0),
  reach bigint check (reach is null or reach >= 0),
  engagements bigint check (engagements is null or engagements >= 0),
  clicks bigint check (clicks is null or clicks >= 0),
  source text not null default 'manual',
  created_at timestamptz not null default timezone('utc', now()),
  unique (campaign_id, metric_date, source)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id),
  reviewee_id uuid not null references public.profiles(id),
  rating integer not null check (rating between 1 and 5),
  body text,
  status public.review_status not null default 'pending',
  created_at timestamptz not null default timezone('utc', now()),
  unique (campaign_id, reviewer_id, reviewee_id)
);

create index campaigns_brand_id_idx on public.campaigns(brand_id);
create index campaigns_status_idx on public.campaigns(status);
create index creator_profiles_niche_idx on public.creator_profiles using gin (to_tsvector('simple', niche));
create index applications_campaign_id_idx on public.campaign_applications(campaign_id);
create index applications_creator_profile_id_idx on public.campaign_applications(creator_profile_id);
create index invitations_creator_profile_id_idx on public.campaign_invitations(creator_profile_id);
create index offers_campaign_id_idx on public.collaboration_offers(campaign_id);
create index deliverables_agreement_id_idx on public.deliverables(agreement_id);
create index messages_campaign_created_idx on public.messages(campaign_id, created_at desc);
create index notifications_profile_created_idx on public.notifications(profile_id, created_at desc);
create index metrics_campaign_date_idx on public.campaign_metrics(campaign_id, metric_date desc);

create or replace function public.set_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = timezone('utc', now()); return new; end $$;
do $$ declare t text; begin foreach t in array array['profiles','brands','creator_profiles','creator_social_accounts','creator_portfolio_items','campaigns','campaign_applications','campaign_invitations','collaboration_offers','agreements','deliverables'] loop execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()', t || '_updated_at', t); end loop; end $$;

create or replace function public.is_campaign_brand(target_campaign_id uuid) returns boolean language sql stable security definer set search_path = public, pg_catalog as $$ select exists (select 1 from public.campaigns c join public.brands b on b.id = c.brand_id where c.id = target_campaign_id and b.profile_id = (select auth.uid())); $$;
create or replace function public.is_campaign_creator(target_campaign_id uuid) returns boolean language sql stable security definer set search_path = public, pg_catalog as $$ select exists (select 1 from public.campaign_applications a join public.creator_profiles cp on cp.id = a.creator_profile_id where a.campaign_id = target_campaign_id and cp.profile_id = (select auth.uid())) or exists (select 1 from public.campaign_invitations i join public.creator_profiles cp on cp.id = i.creator_profile_id where i.campaign_id = target_campaign_id and cp.profile_id = (select auth.uid())); $$;
create or replace function public.is_agreement_participant(target_agreement_id uuid) returns boolean language sql stable security definer set search_path = public, pg_catalog as $$ select exists (select 1 from public.agreements a join public.campaigns c on c.id = a.campaign_id join public.brands b on b.id = c.brand_id where a.id = target_agreement_id and b.profile_id = (select auth.uid())) or exists (select 1 from public.agreements a join public.creator_profiles cp on cp.id = a.creator_profile_id where a.id = target_agreement_id and cp.profile_id = (select auth.uid())); $$;
revoke all on function public.is_campaign_brand(uuid) from public;
revoke all on function public.is_campaign_creator(uuid) from public;
revoke all on function public.is_agreement_participant(uuid) from public;
grant execute on function public.is_campaign_brand(uuid) to authenticated;
grant execute on function public.is_campaign_creator(uuid) to authenticated;
grant execute on function public.is_agreement_participant(uuid) to authenticated;

-- A single database function makes onboarding atomic: profile plus the role-specific record.
create or replace function public.complete_onboarding(input_display_name text, input_account_type public.account_type, input_company_name text default null, input_niche text default null) returns uuid language plpgsql security invoker set search_path = public, pg_catalog as $$ declare new_profile_id uuid := (select auth.uid()); begin if new_profile_id is null then raise exception 'Not authenticated'; end if; insert into public.profiles(id, account_type, display_name) values (new_profile_id, input_account_type, input_display_name); if input_account_type = 'brand' then if input_company_name is null or char_length(input_company_name) = 0 then raise exception 'Company name required'; end if; insert into public.brands(profile_id, company_name) values (new_profile_id, input_company_name); else if input_niche is null or char_length(input_niche) = 0 then raise exception 'Niche required'; end if; insert into public.creator_profiles(profile_id, niche) values (new_profile_id, input_niche); end if; return new_profile_id; end $$;
grant execute on function public.complete_onboarding(text, public.account_type, text, text) to authenticated;

alter table public.profiles enable row level security;
alter table public.brands enable row level security;
alter table public.creator_profiles enable row level security;
alter table public.creator_social_accounts enable row level security;
alter table public.creator_portfolio_items enable row level security;
alter table public.campaign_categories enable row level security;
alter table public.campaigns enable row level security;
alter table public.campaign_applications enable row level security;
alter table public.campaign_invitations enable row level security;
alter table public.collaboration_offers enable row level security;
alter table public.agreements enable row level security;
alter table public.deliverables enable row level security;
alter table public.content_reviews enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.campaign_metrics enable row level security;
alter table public.reviews enable row level security;

create policy "own profile" on public.profiles for all to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "public creator profiles" on public.creator_profiles for select to authenticated using ((select is_public from public.profiles where id = profile_id) = true or profile_id = (select auth.uid()));
create policy "own creator profile" on public.creator_profiles for all to authenticated using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));
create policy "own brand" on public.brands for all to authenticated using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));
create policy "public creator socials" on public.creator_social_accounts for select to authenticated using (exists (select 1 from public.creator_profiles cp join public.profiles p on p.id = cp.profile_id where cp.id = creator_profile_id and (p.is_public or p.id = (select auth.uid()))));
create policy "own creator socials" on public.creator_social_accounts for all to authenticated using (exists (select 1 from public.creator_profiles where id = creator_profile_id and profile_id = (select auth.uid()))) with check (exists (select 1 from public.creator_profiles where id = creator_profile_id and profile_id = (select auth.uid())));
create policy "public portfolio" on public.creator_portfolio_items for select to authenticated using (is_public and exists (select 1 from public.creator_profiles cp join public.profiles p on p.id = cp.profile_id where cp.id = creator_profile_id and p.is_public) or exists (select 1 from public.creator_profiles where id = creator_profile_id and profile_id = (select auth.uid())));
create policy "own portfolio" on public.creator_portfolio_items for all to authenticated using (exists (select 1 from public.creator_profiles where id = creator_profile_id and profile_id = (select auth.uid()))) with check (exists (select 1 from public.creator_profiles where id = creator_profile_id and profile_id = (select auth.uid())));
create policy "categories readable" on public.campaign_categories for select to authenticated using (true);
create policy "brand campaigns" on public.campaigns for all to authenticated using (exists (select 1 from public.brands where id = brand_id and profile_id = (select auth.uid()))) with check (exists (select 1 from public.brands where id = brand_id and profile_id = (select auth.uid())));
create policy "creator sees active campaigns" on public.campaigns for select to authenticated using (status in ('active', 'in_review') or public.is_campaign_brand(id));
create policy "application participants" on public.campaign_applications for select to authenticated using (public.is_campaign_brand(campaign_id) or exists (select 1 from public.creator_profiles where id = creator_profile_id and profile_id = (select auth.uid())));
create policy "creator applies" on public.campaign_applications for insert to authenticated with check (exists (select 1 from public.creator_profiles where id = creator_profile_id and profile_id = (select auth.uid())));
create policy "creator withdraws or brand updates" on public.campaign_applications for update to authenticated using (public.is_campaign_brand(campaign_id) or exists (select 1 from public.creator_profiles where id = creator_profile_id and profile_id = (select auth.uid()))) with check (public.is_campaign_brand(campaign_id) or exists (select 1 from public.creator_profiles where id = creator_profile_id and profile_id = (select auth.uid())));
create policy "brand invites" on public.campaign_invitations for insert to authenticated with check (public.is_campaign_brand(campaign_id));
create policy "invitation participants" on public.campaign_invitations for select to authenticated using (public.is_campaign_brand(campaign_id) or exists (select 1 from public.creator_profiles where id = creator_profile_id and profile_id = (select auth.uid())));
create policy "invitation participants update" on public.campaign_invitations for update to authenticated using (public.is_campaign_brand(campaign_id) or exists (select 1 from public.creator_profiles where id = creator_profile_id and profile_id = (select auth.uid()))) with check (public.is_campaign_brand(campaign_id) or exists (select 1 from public.creator_profiles where id = creator_profile_id and profile_id = (select auth.uid())));
create policy "offer participants" on public.collaboration_offers for select to authenticated using (public.is_campaign_brand(campaign_id) or public.is_campaign_creator(campaign_id));
create policy "offer participants create" on public.collaboration_offers for insert to authenticated with check ((public.is_campaign_brand(campaign_id) or public.is_campaign_creator(campaign_id)) and created_by = (select auth.uid()));
create policy "offer participants update" on public.collaboration_offers for update to authenticated using (public.is_campaign_brand(campaign_id) or public.is_campaign_creator(campaign_id)) with check (public.is_campaign_brand(campaign_id) or public.is_campaign_creator(campaign_id));
create policy "agreement participants" on public.agreements for select to authenticated using (public.is_agreement_participant(id));
create policy "agreement participants update" on public.agreements for update to authenticated using (public.is_agreement_participant(id)) with check (public.is_agreement_participant(id));
create policy "deliverable participants" on public.deliverables for select to authenticated using (public.is_agreement_participant(agreement_id));
create policy "creator submits deliverables" on public.deliverables for insert to authenticated with check (submitted_by = (select auth.uid()) and public.is_agreement_participant(agreement_id));
create policy "deliverable participants update" on public.deliverables for update to authenticated using (public.is_agreement_participant(agreement_id)) with check (public.is_agreement_participant(agreement_id));
create policy "reviews on accessible deliverables" on public.content_reviews for select to authenticated using (public.is_agreement_participant((select agreement_id from public.deliverables where id = deliverable_id)));
create policy "review participants write" on public.content_reviews for insert to authenticated with check (reviewer_id = (select auth.uid()) and public.is_agreement_participant((select agreement_id from public.deliverables where id = deliverable_id)));
create policy "campaign messages" on public.messages for select to authenticated using (public.is_campaign_brand(campaign_id) or public.is_campaign_creator(campaign_id));
create policy "campaign participants message" on public.messages for insert to authenticated with check (sender_id = (select auth.uid()) and (public.is_campaign_brand(campaign_id) or public.is_campaign_creator(campaign_id)));
create policy "own notifications" on public.notifications for select to authenticated using (profile_id = (select auth.uid()));
create policy "own notifications update" on public.notifications for update to authenticated using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));
create policy "campaign participants metrics" on public.campaign_metrics for select to authenticated using (public.is_campaign_brand(campaign_id) or public.is_campaign_creator(campaign_id));
create policy "brand metrics write" on public.campaign_metrics for all to authenticated using (public.is_campaign_brand(campaign_id)) with check (public.is_campaign_brand(campaign_id));
create policy "campaign participants reviews" on public.reviews for select to authenticated using (reviewer_id = (select auth.uid()) or reviewee_id = (select auth.uid()) or public.is_campaign_brand(campaign_id));
create policy "participants create reviews" on public.reviews for insert to authenticated with check (reviewer_id = (select auth.uid()) and (public.is_campaign_brand(campaign_id) or public.is_campaign_creator(campaign_id)));

insert into storage.buckets (id, name, public) values ('creator-portfolios', 'creator-portfolios', false), ('campaign-deliverables', 'campaign-deliverables', false) on conflict (id) do nothing;
create policy "portfolio upload own folder" on storage.objects for insert to authenticated with check (bucket_id = 'creator-portfolios' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "portfolio read own folder" on storage.objects for select to authenticated using (bucket_id = 'creator-portfolios' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "portfolio update own folder" on storage.objects for update to authenticated using (bucket_id = 'creator-portfolios' and (storage.foldername(name))[1] = (select auth.uid())::text) with check (bucket_id = 'creator-portfolios' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "portfolio delete own folder" on storage.objects for delete to authenticated using (bucket_id = 'creator-portfolios' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "deliverable upload participant" on storage.objects for insert to authenticated with check (bucket_id = 'campaign-deliverables' and public.is_campaign_creator((storage.foldername(name))[1]::uuid));
create policy "deliverable read participant" on storage.objects for select to authenticated using (bucket_id = 'campaign-deliverables' and (public.is_campaign_brand((storage.foldername(name))[1]::uuid) or public.is_campaign_creator((storage.foldername(name))[1]::uuid)));
create policy "deliverable update participant" on storage.objects for update to authenticated using (bucket_id = 'campaign-deliverables' and public.is_campaign_creator((storage.foldername(name))[1]::uuid)) with check (bucket_id = 'campaign-deliverables' and public.is_campaign_creator((storage.foldername(name))[1]::uuid));
create policy "deliverable delete creator" on storage.objects for delete to authenticated using (bucket_id = 'campaign-deliverables' and public.is_campaign_creator((storage.foldername(name))[1]::uuid));
