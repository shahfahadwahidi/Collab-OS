create or replace function public.prevent_account_type_change() returns trigger language plpgsql set search_path = public, pg_catalog as $$ begin if tg_op = 'UPDATE' and new.account_type is distinct from old.account_type then raise exception 'Account type cannot be changed'; end if; return new; end $$;
create trigger profiles_account_type_immutable before update on public.profiles for each row execute function public.prevent_account_type_change();

create or replace function public.validate_brand_profile_role() returns trigger language plpgsql set search_path = public, pg_catalog as $$ begin if not exists (select 1 from public.profiles where id = new.profile_id and account_type = 'brand') then raise exception 'Profile must have brand account type'; end if; return new; end $$;
create trigger brands_profile_role before insert or update on public.brands for each row execute function public.validate_brand_profile_role();

create or replace function public.validate_creator_profile_role() returns trigger language plpgsql set search_path = public, pg_catalog as $$ begin if not exists (select 1 from public.profiles where id = new.profile_id and account_type = 'creator') then raise exception 'Profile must have creator account type'; end if; return new; end $$;
create trigger creator_profiles_profile_role before insert or update on public.creator_profiles for each row execute function public.validate_creator_profile_role();

drop policy "own profile" on public.profiles;
create policy "read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "insert own profile" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "update own profile fields" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
