-- Applied to project grooveli-sign (eu-west-2) on 2026-12-04.
-- Signed submissions. Written only by the Grooveli Sign server (secret key).
create table public.submissions (
  id uuid primary key,
  reference text not null unique,
  created_at timestamptz not null default now(),
  status text not null default 'submitted' check (status in ('submitted')),
  candidate_name text not null check (char_length(candidate_name) between 2 and 120),
  document_name text not null check (char_length(document_name) between 1 and 255),
  document_pages integer not null check (document_pages > 0),
  original_sha256 text not null check (original_sha256 ~ '^[0-9a-f]{64}$'),
  signed_sha256 text not null check (signed_sha256 ~ '^[0-9a-f]{64}$'),
  original_path text not null,
  signed_path text not null,
  consent_version text not null,
  consent_text text not null,
  signed_at timestamptz not null,
  ip_hash text,
  user_agent text
);

comment on table public.submissions is 'Candidate signatures. Server-only access; HR read access is added with HR login.';
comment on column public.submissions.ip_hash is 'Salted SHA-256 of the submitter IP, for abuse limits. Raw IPs are never stored.';

create index submissions_created_at_idx on public.submissions (created_at desc);

-- Simple abuse protection: one row per upload/submission attempt, keyed by salted IP hash.
create table public.request_log (
  id bigint generated always as identity primary key,
  action text not null check (action in ('upload', 'submit')),
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index request_log_lookup_idx on public.request_log (ip_hash, action, created_at desc);

-- Lock both tables down: RLS on with no policies, and no grants to public roles.
alter table public.submissions enable row level security;
alter table public.request_log enable row level security;
revoke all on public.submissions from anon, authenticated;
revoke all on public.request_log from anon, authenticated;

-- Private bucket for original and signed PDFs. No storage policies: only signed URLs
-- created by the server can upload or download.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('signing-documents', 'signing-documents', false, 10485760, array['application/pdf']);
