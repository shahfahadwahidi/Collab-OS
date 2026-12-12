-- Keep the admin audit policy statement-stable for PostgreSQL's RLS planner.
-- The private helper is already restricted to authenticated users and reads the
-- server-managed app_metadata role claim.
drop policy if exists "admins read audit logs" on public.admin_audit_logs;
create policy "admins read audit logs" on public.admin_audit_logs
  for select to authenticated
  using ((select private.is_admin()));
