-- Remove anonymous RPC access from internal ownership helpers and pin the
-- trigger function search path for Supabase security advisor compliance.
alter function public.set_updated_at() set search_path = public, pg_catalog;

revoke execute on function public.is_campaign_brand(uuid) from anon;
revoke execute on function public.is_campaign_creator(uuid) from anon;
revoke execute on function public.is_agreement_participant(uuid) from anon;
revoke execute on function public.is_agreement_brand(uuid) from anon;
revoke execute on function public.is_agreement_creator(uuid) from anon;
