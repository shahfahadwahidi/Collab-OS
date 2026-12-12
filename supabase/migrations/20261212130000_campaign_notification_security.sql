-- Route campaign lifecycle notifications through a private helper.
-- Recipient rows must never be writable by an arbitrary authenticated client.
create or replace function private.create_notification(
  target_profile_id uuid,
  notification_type text,
  notification_title text,
  notification_body text
) returns void
language plpgsql
security definer
set search_path = public, pg_catalog
as $$
begin
  insert into public.notifications(profile_id, type, title, body)
  values (target_profile_id, notification_type, notification_title, notification_body);
end;
$$;
revoke all on function private.create_notification(uuid, text, text, text) from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.create_notification(uuid, text, text, text) to authenticated;

create or replace function public.apply_to_campaign(target_campaign_id uuid, application_pitch text, application_rate numeric) returns public.campaign_applications language plpgsql security invoker set search_path = public, private, pg_catalog as $$ declare creator_id uuid; result public.campaign_applications; brand_profile uuid; begin select cp.id into creator_id from public.creator_profiles cp where cp.profile_id = (select auth.uid()); if creator_id is null then raise exception 'Creator profile required'; end if; if not exists (select 1 from public.campaigns where id = target_campaign_id and status = 'active' and (application_deadline is null or application_deadline > timezone('utc', now()))) then raise exception 'Campaign is not accepting applications'; end if; if exists (select 1 from public.campaign_applications where campaign_id = target_campaign_id and creator_profile_id = creator_id) then raise exception 'Application already exists'; end if; insert into public.campaign_applications(campaign_id, creator_profile_id, pitch, proposed_rate) values (target_campaign_id, creator_id, application_pitch, application_rate) returning * into result; select b.profile_id into brand_profile from public.campaigns c join public.brands b on b.id = c.brand_id where c.id = target_campaign_id; perform private.create_notification(brand_profile, 'application_received', 'New campaign application', 'A creator applied to your campaign.'); return result; end $$;

create or replace function public.review_application(target_application_id uuid, next_status public.application_status) returns public.campaign_applications language plpgsql security invoker set search_path = public, private, pg_catalog as $$ declare result public.campaign_applications; creator_profile uuid; begin if next_status not in ('shortlisted', 'accepted', 'rejected') then raise exception 'Invalid review status'; end if; update public.campaign_applications a set status = next_status where a.id = target_application_id and public.is_campaign_brand(a.campaign_id) returning a.* into result; if result.id is null then raise exception 'Application not found or unauthorized'; end if; creator_profile := result.creator_profile_id; perform private.create_notification(cp.profile_id, 'application_status_changed', 'Application status updated', 'Your campaign application status changed.') from public.creator_profiles cp where cp.id = creator_profile; return result; end $$;

create or replace function public.invite_creator(target_campaign_id uuid, target_creator_profile_id uuid, invitation_message text) returns public.campaign_invitations language plpgsql security invoker set search_path = public, private, pg_catalog as $$ declare result public.campaign_invitations; creator_profile uuid; begin if not public.is_campaign_brand(target_campaign_id) then raise exception 'Campaign ownership verification failed'; end if; insert into public.campaign_invitations(campaign_id, creator_profile_id, message) values (target_campaign_id, target_creator_profile_id, invitation_message) returning * into result; select profile_id into creator_profile from public.creator_profiles where id = target_creator_profile_id; perform private.create_notification(creator_profile, 'campaign_invitation', 'You received a campaign invitation', coalesce(invitation_message, 'A brand invited you to collaborate.')); return result; end $$;

create or replace function public.respond_to_invitation(target_invitation_id uuid, next_status public.invitation_status) returns public.campaign_invitations language plpgsql security invoker set search_path = public, private, pg_catalog as $$ declare result public.campaign_invitations; brand_profile uuid; begin if next_status not in ('accepted', 'declined') then raise exception 'Invalid invitation response'; end if; update public.campaign_invitations i set status = next_status where i.id = target_invitation_id and exists (select 1 from public.creator_profiles cp where cp.id = i.creator_profile_id and cp.profile_id = (select auth.uid())) and i.status = 'pending' returning i.* into result; if result.id is null then raise exception 'Invitation cannot be answered'; end if; select b.profile_id into brand_profile from public.campaigns c join public.brands b on b.id = c.brand_id where c.id = result.campaign_id; perform private.create_notification(brand_profile, 'invitation_response', 'Invitation response received', 'A creator responded to your invitation.'); return result; end $$;
