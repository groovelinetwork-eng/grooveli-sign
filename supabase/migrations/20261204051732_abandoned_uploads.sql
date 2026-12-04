-- Applied to project grooveli-sign (eu-west-2) on 2026-12-04.
-- Lists stored PDFs that belong to no submission and are older than max_age:
--  * incoming/<id>/... uploads that were never submitted
--  * submissions/<id>/... files whose submission record was never created (failed part-way)
-- Only the server (secret key / service_role) may call it. Files are deleted via the Storage API.
create function public.abandoned_document_paths(max_age interval default interval '24 hours', max_rows integer default 500)
returns setof text
language sql
stable
security definer
set search_path = ''
as $$
  select o.name
  from storage.objects o
  where o.bucket_id = 'signing-documents'
    and o.created_at < now() - max_age
    and (
      o.name like 'incoming/%'
      or (
        o.name like 'submissions/%'
        and not exists (
          select 1 from public.submissions s
          where s.id::text = split_part(o.name, '/', 2)
        )
      )
    )
  order by o.created_at
  limit least(greatest(max_rows, 1), 1000);
$$;

revoke execute on function public.abandoned_document_paths(interval, integer) from public, anon, authenticated;
grant execute on function public.abandoned_document_paths(interval, integer) to service_role;
