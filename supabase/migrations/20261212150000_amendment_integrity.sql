create or replace function public.prevent_amendment_tampering() returns trigger
language plpgsql
set search_path = public, pg_catalog
as $$
begin
  if old.status <> 'pending' then
    raise exception 'Finalized amendments cannot be modified';
  end if;
  if (new.status is distinct from old.status
      or new.brand_accepted_at is distinct from old.brand_accepted_at
      or new.creator_accepted_at is distinct from old.creator_accepted_at)
     and current_setting('collabos.amendment_action', true) <> 'respond' then
    raise exception 'Amendment acceptance must use the acceptance workflow';
  end if;
  if old.proposed_by <> (select auth.uid())
     and (new.terms is distinct from old.terms or new.summary is distinct from old.summary) then
    raise exception 'Only the amendment proposer can edit pending terms';
  end if;
  return new;
end;
$$;
drop trigger if exists protect_amendment_changes on public.agreement_amendments;
create trigger protect_amendment_changes before update on public.agreement_amendments for each row execute function public.prevent_amendment_tampering();

create or replace function public.respond_to_agreement_amendment(target_amendment_id uuid, accept_amendment boolean) returns public.agreement_amendments language plpgsql security invoker set search_path = public, pg_catalog as $$ declare amendment public.agreement_amendments; result public.agreement_amendments; begin select * into amendment from public.agreement_amendments where id = target_amendment_id and status = 'pending'; if amendment.id is null or not public.is_agreement_participant(amendment.agreement_id) then raise exception 'Amendment access denied'; end if; perform set_config('collabos.amendment_action', 'respond', true); if not accept_amendment then update public.agreement_amendments set status = 'rejected' where id = target_amendment_id returning * into result; return result; end if; if public.is_agreement_brand(amendment.agreement_id) then update public.agreement_amendments set brand_accepted_at = coalesce(brand_accepted_at, timezone('utc', now())) where id = target_amendment_id returning * into result; else update public.agreement_amendments set creator_accepted_at = coalesce(creator_accepted_at, timezone('utc', now())) where id = target_amendment_id returning * into result; end if; if result.brand_accepted_at is not null and result.creator_accepted_at is not null then update public.agreement_amendments set status = 'accepted' where id = result.id returning * into result; update public.agreements set terms = result.terms, agreement_summary = result.summary where id = result.agreement_id; end if; return result; end $$;
grant execute on function public.respond_to_agreement_amendment(uuid, boolean) to authenticated;
