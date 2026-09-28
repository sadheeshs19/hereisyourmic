-- Switch user identity from Supabase Auth to Firebase Auth.
--
-- Firebase user IDs are strings like "kX9f2...", not UUIDs, so the user id
-- columns become text. The app now reads and writes these tables only from
-- the server with the service-role key, always filtering by the signed-in
-- Firebase user's id, so the old auth.uid()-based row-level security
-- policies no longer apply and are dropped. RLS itself stays ON with no
-- policies, which means the public anon key (the one shipped to browsers)
-- can no longer read or write user data at all.
--
-- No rows are deleted. Rows created under Supabase Auth keep their old UUIDs
-- (now as text) and simply won't match any Firebase account. To clear old
-- test data, run separately:
--   delete from public.daily_records; delete from public.challenges; delete from public.profiles;

-- 1. Drop RLS policies on the user tables (they reference auth.uid() and would
--    block the column type change).
do $$
declare r record;
begin
  for r in
    select policyname, tablename from pg_policies
    where schemaname = 'public' and tablename in ('profiles', 'challenges', 'daily_records')
  loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- 2. Drop foreign keys that point at auth.users or at profiles.id; they are
--    re-created against the new text ids below.
do $$
declare r record;
begin
  for r in
    select con.conname, rel.relname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace n on n.oid = rel.relnamespace
    where con.contype = 'f'
      and n.nspname = 'public'
      and rel.relname in ('profiles', 'challenges', 'daily_records')
      and con.confrelid in ('auth.users'::regclass, 'public.profiles'::regclass)
  loop
    execute format('alter table public.%I drop constraint %I', r.relname, r.conname);
  end loop;
end $$;

-- 3. Defaults like auth.uid() or gen_random_uuid() can't be cast to text.
alter table public.profiles alter column id drop default;
alter table public.challenges alter column user_id drop default;
alter table public.daily_records alter column user_id drop default;

-- 4. Firebase user ids are text.
alter table public.profiles alter column id type text using id::text;
alter table public.challenges alter column user_id type text using user_id::text;
alter table public.daily_records alter column user_id type text using user_id::text;

-- 5. Tie challenges and takes back to profiles. NOT VALID skips checking old
--    rows (see note above) but is enforced for everything written from now on.
alter table public.challenges
  add constraint challenges_user_id_fkey
  foreign key (user_id) references public.profiles (id) on delete cascade not valid;
alter table public.daily_records
  add constraint daily_records_user_id_fkey
  foreign key (user_id) references public.profiles (id) on delete cascade not valid;

-- 6. Keep RLS on (with no policies) so only the server's service-role key can
--    touch user data.
alter table public.profiles enable row level security;
alter table public.challenges enable row level security;
alter table public.daily_records enable row level security;
