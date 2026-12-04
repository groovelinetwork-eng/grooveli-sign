# Supabase

Database changes for the `grooveli-sign` project (London, eu-west-2), in the order they were applied.
Each file in `migrations/` matches a migration recorded in Supabase.

## Giving someone HR access

1. Supabase dashboard > Authentication > Users > **Add user** > Create new user.
   Enter their email and a password, and tick **Auto Confirm User**.
2. Supabase dashboard > SQL Editor, run (with their email):

   ```sql
   insert into public.hr_users (user_id, email)
   select id, email from auth.users where email = 'person@example.com';
   ```

To remove access: `delete from public.hr_users where email = 'person@example.com';`

## Automatic clean-up (retention)

The app applies these rules every night at 03:00 UTC (Vercel Cron calls `/api/cron/retention` with `CRON_SECRET`,
see `vercel.json`), and also in the background at most every 10 minutes when someone uploads or HR opens the
dashboard. The periods live in `lib/signing/cleanup.ts` and must match the privacy notice (`app/privacy/page.tsx`).

- Uploaded PDFs never submitted, and files from submissions that failed part-way: deleted after 24 hours
  (`public.abandoned_document_paths`).
- Signed submissions: files and record deleted 2 years after signing (`public.expired_submissions`).
- `request_log` (abuse protection): entries deleted after 24 months.

Files are always deleted through the Storage API, never by deleting rows in `storage.objects`.
