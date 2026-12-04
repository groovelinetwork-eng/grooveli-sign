-- Applied to project grooveli-sign (eu-west-2) on 2026-12-04.
-- HR access: only users listed in hr_users can read submissions and their files.

create table public.hr_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  added_at timestamptz not null default now()
);
comment on table public.hr_users is 'Accounts allowed into the HR dashboard. Add rows via SQL/dashboard only.';

alter table public.hr_users enable row level security;
revoke all on public.hr_users from anon, authenticated;
grant select on public.hr_users to authenticated;
-- A signed-in user may see only their own membership row.
create policy "Users can see their own HR membership"
  on public.hr_users for select to authenticated
  using (user_id = (select auth.uid()));

-- Membership check lives in a private schema that the Data API does not expose.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create function private.is_hr()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.hr_users where user_id = (select auth.uid()));
$$;
revoke execute on function private.is_hr() from public, anon;
grant execute on function private.is_hr() to authenticated;

-- HR can read submissions (read-only: no insert/update/delete grants or policies).
grant select on public.submissions to authenticated;
create policy "HR can read submissions"
  on public.submissions for select to authenticated
  using ((select private.is_hr()));

-- HR can read stored PDFs (used to create short-lived download links).
create policy "HR can read signing documents"
  on storage.objects for select to authenticated
  using (bucket_id = 'signing-documents' and (select private.is_hr()));
