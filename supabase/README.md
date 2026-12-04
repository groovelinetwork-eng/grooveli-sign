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
