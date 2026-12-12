-- Allow only authorized administrative review and explicitly published feedback.
create policy "admins read trust indicators" on public.profile_trust_indicators
  for select to authenticated using (private.is_admin());
create policy "admins read disputes" on public.disputes
  for select to authenticated using (private.is_admin());
create policy "published reviews visible" on public.reviews
  for select to authenticated using (
    status = 'published'
    and exists (select 1 from public.profiles where id = reviewee_id and is_public)
  );
