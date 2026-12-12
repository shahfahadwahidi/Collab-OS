-- CollabOS backend optimization
--
-- This migration is additive: it only adds indexes and improves the planner's
-- evaluation of an existing admin RLS policy. It does not change or delete data.

-- Cover foreign keys used by joins, authorization checks, and cascading writes.
create index if not exists account_suspensions_created_by_idx
  on public.account_suspensions(created_by);
create index if not exists account_suspensions_profile_id_idx
  on public.account_suspensions(profile_id);
create index if not exists account_suspensions_revoked_by_idx
  on public.account_suspensions(revoked_by);
create index if not exists admin_audit_logs_actor_id_idx
  on public.admin_audit_logs(actor_id);
create index if not exists agreement_amendments_proposed_by_idx
  on public.agreement_amendments(proposed_by);
create index if not exists agreements_creator_profile_id_idx
  on public.agreements(creator_profile_id);
create index if not exists campaign_metrics_verified_by_idx
  on public.campaign_metrics(verified_by);
create index if not exists campaigns_ai_reviewed_by_idx
  on public.campaigns(ai_reviewed_by);
create index if not exists campaigns_category_id_idx
  on public.campaigns(category_id);
create index if not exists collaboration_offers_created_by_idx
  on public.collaboration_offers(created_by);
create index if not exists collaboration_offers_creator_profile_id_idx
  on public.collaboration_offers(creator_profile_id);
create index if not exists collaboration_offers_parent_offer_id_idx
  on public.collaboration_offers(parent_offer_id);
create index if not exists collaboration_offers_responded_by_idx
  on public.collaboration_offers(responded_by);
create index if not exists content_reviews_deliverable_id_idx
  on public.content_reviews(deliverable_id);
create index if not exists content_reviews_reviewer_id_idx
  on public.content_reviews(reviewer_id);
create index if not exists creator_portfolio_items_creator_profile_id_idx
  on public.creator_portfolio_items(creator_profile_id);
create index if not exists deliverable_revisions_submitted_by_idx
  on public.deliverable_revisions(submitted_by);
create index if not exists deliverables_submitted_by_idx
  on public.deliverables(submitted_by);
create index if not exists disputes_campaign_id_idx
  on public.disputes(campaign_id);
create index if not exists disputes_opened_by_idx
  on public.disputes(opened_by);
create index if not exists disputes_resolved_by_idx
  on public.disputes(resolved_by);
create index if not exists messages_sender_id_idx
  on public.messages(sender_id);
create index if not exists profile_trust_indicators_verified_by_idx
  on public.profile_trust_indicators(verified_by);
create index if not exists reports_reporter_id_idx
  on public.reports(reporter_id);
create index if not exists reports_resolved_by_idx
  on public.reports(resolved_by);
create index if not exists reports_target_campaign_id_idx
  on public.reports(target_campaign_id);
create index if not exists reports_target_deliverable_id_idx
  on public.reports(target_deliverable_id);
create index if not exists reports_target_profile_id_idx
  on public.reports(target_profile_id);
create index if not exists reviews_reviewee_id_idx
  on public.reviews(reviewee_id);
create index if not exists reviews_reviewer_id_idx
  on public.reviews(reviewer_id);

-- Composite/partial indexes reflect the authenticated page queries: owner or
-- participant filtering followed by newest-first ordering, plus public campaign
-- discovery and unread notification lookups.
create index if not exists campaigns_brand_created_idx
  on public.campaigns(brand_id, created_at desc);
create index if not exists campaigns_published_created_idx
  on public.campaigns(created_at desc)
  where status in ('active', 'in_review');
create index if not exists profiles_public_creator_name_idx
  on public.profiles(display_name)
  where account_type = 'creator' and is_public = true;
create index if not exists creator_profiles_available_profile_idx
  on public.creator_profiles(profile_id)
  where is_available = true;
create index if not exists applications_campaign_created_idx
  on public.campaign_applications(campaign_id, created_at desc);
create index if not exists applications_creator_created_idx
  on public.campaign_applications(creator_profile_id, created_at desc);
create index if not exists invitations_creator_created_idx
  on public.campaign_invitations(creator_profile_id, created_at desc);
create index if not exists agreements_campaign_created_idx
  on public.agreements(campaign_id, created_at desc);
create index if not exists agreements_creator_created_idx
  on public.agreements(creator_profile_id, created_at desc);
create index if not exists offers_creator_created_idx
  on public.collaboration_offers(creator_profile_id, created_at desc);
create index if not exists deliverables_agreement_created_idx
  on public.deliverables(agreement_id, created_at desc);
create index if not exists notifications_unread_profile_created_idx
  on public.notifications(profile_id, created_at desc)
  where read_at is null;
create index if not exists reports_queue_idx
  on public.reports(status, created_at desc);
create index if not exists admin_audit_logs_created_idx
  on public.admin_audit_logs(created_at desc);

-- Use a scalar subquery so the admin helper is initialized once per statement
-- rather than once for every row scanned in the admin audit log.
drop policy if exists "admins read audit logs" on public.admin_audit_logs;
create policy "admins read audit logs" on public.admin_audit_logs
  for select to authenticated
  using ((select private.is_admin()));
