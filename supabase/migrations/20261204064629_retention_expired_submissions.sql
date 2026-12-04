-- Applied to project grooveli-sign (eu-west-2) on 2026-12-04.
-- Lists submissions whose retention period has ended (signed more than max_age ago), with their file paths.
-- The server deletes the files through the Storage API, then the rows. Only the server may call it.
create function public.expired_submissions(max_age interval default interval '2 years', max_rows integer default 200)
returns table (id uuid, original_path text, signed_path text)
language sql
stable
security definer
set search_path = ''
as $$
  select s.id, s.original_path, s.signed_path
  from public.submissions s
  where s.signed_at < now() - max_age
  order by s.signed_at
  limit least(greatest(max_rows, 1), 500);
$$;

revoke execute on function public.expired_submissions(interval, integer) from public, anon, authenticated;
grant execute on function public.expired_submissions(interval, integer) to service_role;
