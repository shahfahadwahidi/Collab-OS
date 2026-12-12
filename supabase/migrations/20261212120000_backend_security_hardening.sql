-- Backend security hardening identified during the CollabOS integration audit.
-- Apply to the existing project after reviewing with Supabase migration tooling.

-- Admin RPCs are SECURITY INVOKER, so their writes require explicit RLS policies.
create policy "admins read profiles" on public.profiles
  for select to authenticated using (private.is_admin());

create policy "admins read campaigns" on public.campaigns
  for select to authenticated using (private.is_admin());
create policy "admins moderate campaigns" on public.campaigns
  for update to authenticated using (private.is_admin()) with check (private.is_admin());

create policy "admins read reports" on public.reports
  for select to authenticated using (private.is_admin() or reporter_id = (select auth.uid()));
create policy "admins resolve reports" on public.reports
  for update to authenticated using (private.is_admin()) with check (private.is_admin());

create policy "admins verify trust indicators" on public.profile_trust_indicators
  for insert to authenticated with check (private.is_admin());

create policy "admins create suspensions" on public.account_suspensions
  for insert to authenticated with check (private.is_admin());
create policy "admins read suspensions" on public.account_suspensions
  for select to authenticated using (private.is_admin() or profile_id = (select auth.uid()));

create policy "admins write audit logs" on public.admin_audit_logs
  for insert to authenticated with check (private.is_admin() and actor_id = (select auth.uid()));

-- A creator may only create a counteroffer against an existing offer addressed to
-- that creator. Brands may create initial offers for their own campaigns.
create or replace function public.send_collaboration_offer(
  target_campaign_id uuid,
  target_creator_profile_id uuid,
  offer_amount numeric,
  offer_currency text,
  offer_terms jsonb,
  prior_offer_id uuid default null
) returns public.collaboration_offers
language plpgsql security invoker set search_path = public, pg_catalog as $$
declare
  result public.collaboration_offers;
  creator_profile uuid;
begin
  if public.is_campaign_brand(target_campaign_id) then
    null;
  elsif prior_offer_id is null
    or not exists (
      select 1 from public.creator_profiles
      where id = target_creator_profile_id and profile_id = (select auth.uid())
    ) then
    raise exception 'Only the campaign brand may send an initial offer';
  end if;

  if prior_offer_id is not null and not exists (
    select 1 from public.collaboration_offers
    where id = prior_offer_id
      and campaign_id = target_campaign_id
      and creator_profile_id = target_creator_profile_id
      and status in ('countered', 'declined')
  ) then
    raise exception 'Prior offer is not available for a new offer';
  end if;

  insert into public.collaboration_offers(campaign_id, creator_profile_id, created_by, amount, currency, terms, status, parent_offer_id)
  values (target_campaign_id, target_creator_profile_id, (select auth.uid()), offer_amount, upper(offer_currency), offer_terms, 'sent', prior_offer_id)
  returning * into result;

  select profile_id into creator_profile from public.creator_profiles where id = target_creator_profile_id;
  insert into public.notifications(profile_id, type, title, body)
  values (creator_profile, 'new_offer', 'New collaboration offer', 'A brand sent you an offer to review.');
  return result;
end $$;

-- Only the other party may respond to an offer: creators respond to brand offers,
-- and brands respond to creator counteroffers.
create or replace function public.respond_to_offer(
  target_offer_id uuid,
  next_status public.offer_status,
  counter_amount numeric default null,
  counter_currency text default null,
  counter_terms jsonb default null
) returns public.collaboration_offers
language plpgsql security invoker set search_path = public, pg_catalog as $$
declare
  current_offer public.collaboration_offers;
  result public.collaboration_offers;
  brand_profile uuid;
  creator_profile uuid;
  responder_is_brand boolean;
  responder_is_creator boolean;
begin
  select * into current_offer from public.collaboration_offers
  where id = target_offer_id and status in ('sent', 'countered');
  if current_offer.id is null then raise exception 'Offer is not available for a response'; end if;

  select exists (
    select 1 from public.campaigns c join public.brands b on b.id = c.brand_id
    where c.id = current_offer.campaign_id and b.profile_id = (select auth.uid())
  ) into responder_is_brand;
  select exists (
    select 1 from public.creator_profiles cp
    where cp.id = current_offer.creator_profile_id and cp.profile_id = (select auth.uid())
  ) into responder_is_creator;
  if not responder_is_brand and not responder_is_creator then raise exception 'Collaboration access denied'; end if;

  if responder_is_brand = responder_is_creator then raise exception 'Invalid collaboration participant'; end if;
  if responder_is_brand and exists (select 1 from public.brands b where b.profile_id = current_offer.created_by) then
    raise exception 'The offer sender cannot respond to its own offer';
  end if;
  if responder_is_creator and exists (select 1 from public.creator_profiles cp where cp.profile_id = current_offer.created_by) then
    raise exception 'The offer sender cannot respond to its own offer';
  end if;

  if next_status = 'accepted' then
    update public.collaboration_offers set status = 'accepted', responded_at = timezone('utc', now()), responded_by = (select auth.uid()) where id = target_offer_id returning * into result;
    if not exists (select 1 from public.agreements where offer_id = target_offer_id) then
      insert into public.agreements(campaign_id, creator_profile_id, offer_id, terms, status) values (current_offer.campaign_id, current_offer.creator_profile_id, target_offer_id, current_offer.terms, 'pending');
    end if;
  elsif next_status in ('declined', 'countered') then
    update public.collaboration_offers set status = next_status, responded_at = timezone('utc', now()), responded_by = (select auth.uid()) where id = target_offer_id returning * into result;
    if next_status = 'countered' then
      if counter_amount is null or counter_currency is null or counter_terms is null then raise exception 'Counteroffer requires amount, currency, and terms'; end if;
      perform public.send_collaboration_offer(current_offer.campaign_id, current_offer.creator_profile_id, counter_amount, counter_currency, counter_terms, target_offer_id);
    end if;
  else raise exception 'Invalid offer response'; end if;

  select b.profile_id into brand_profile from public.campaigns c join public.brands b on b.id = c.brand_id where c.id = current_offer.campaign_id;
  select cp.profile_id into creator_profile from public.creator_profiles cp where cp.id = current_offer.creator_profile_id;
  insert into public.notifications(profile_id, type, title, body)
  values (case when (select auth.uid()) = creator_profile then brand_profile else creator_profile end, 'offer_response', 'Offer response received', 'A collaboration offer was updated.');
  return result;
end $$;
