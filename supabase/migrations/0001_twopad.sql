-- TwoPad backend, part 1: tables, rules and functions.
-- Every write goes through a function that checks who is asking. The app has no direct table
-- access except reading its own row in pads, which is only used as a "something changed" signal.

create schema if not exists app;
revoke all on schema app from public;

-- Tables ---------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 24),
  expo_token text,
  widget_push_token text,
  created_at timestamptz not null default now()
);

create table public.pads (
  id uuid primary key default gen_random_uuid(),
  code text unique,
  code_expires timestamptz,
  tz text not null default 'UTC',
  since date,
  theme text not null default 'rose' check (char_length(theme) < 20),
  font text not null default 'hand' check (char_length(font) < 20),
  paper text not null default 'ruled' check (char_length(paper) < 20),
  pack text not null default 'everyday' check (char_length(pack) < 20),
  rev bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.members (
  pad_id uuid not null references public.pads(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  widget_token text not null unique default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  joined_at timestamptz not null default clock_timestamp(),
  primary key (pad_id, user_id)
);
create index on public.members(user_id);

create table public.pages (
  id uuid primary key default gen_random_uuid(),
  pad_id uuid not null references public.pads(id) on delete cascade,
  created_at timestamptz not null default clock_timestamp(),
  closed_at timestamptz
);
create unique index one_open_page on public.pages(pad_id) where closed_at is null;

create table public.blocks (
  id uuid primary key,
  page_id uuid not null references public.pages(id) on delete cascade,
  pad_id uuid not null references public.pads(id) on delete cascade,
  kind text not null check (kind in ('text','check','doodle','photo')),
  text text not null default '' check (char_length(text) <= 2000),
  done boolean not null default false,
  data jsonb,
  author uuid not null,
  editor uuid not null,
  rev int not null default 1,
  release_at timestamptz,
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp()
);
create index on public.blocks(page_id, created_at);
create index on public.blocks(release_at) where release_at is not null;

-- A round is a set of questions both people answer. Answers stay secret until both are in.
create table public.rounds (
  id uuid primary key default gen_random_uuid(),
  pad_id uuid not null references public.pads(id) on delete cascade,
  kind text not null check (kind in ('daily','picks')),
  day date,
  questions text[] not null check (cardinality(questions) between 1 and 10),
  started_by uuid not null,
  created_at timestamptz not null default clock_timestamp()
);
create unique index one_daily on public.rounds(pad_id, day) where kind = 'daily';
create index on public.rounds(pad_id, created_at desc);

create table public.answers (
  round_id uuid not null references public.rounds(id) on delete cascade,
  user_id uuid not null,
  value text[] not null,
  created_at timestamptz not null default clock_timestamp(),
  primary key (round_id, user_id)
);

create table public.games (
  id uuid primary key default gen_random_uuid(),
  pad_id uuid not null references public.pads(id) on delete cascade,
  kind text not null check (kind in ('ttt','chain','drawing','quiz')),
  state jsonb not null,
  secret text,                       -- the word to guess; only ever sent to the person who drew it
  status text not null default 'active' check (status in ('active','done')),
  turn uuid,
  winner uuid,
  started_by uuid not null,
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp()
);
create index on public.games(pad_id, updated_at desc);

create table public.blocked (
  blocker uuid not null references auth.users(id) on delete cascade,
  target uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, target)
);

-- Kept after a pad is closed so a report can still be looked at. Open it in the Table Editor.
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter uuid references auth.users(id) on delete set null,
  target uuid,
  reason text not null check (char_length(reason) between 1 and 60),
  details text check (char_length(details) <= 1000),
  content jsonb,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.join_attempts (
  user_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now()
);
create index on public.join_attempts(user_id, at);

-- Messages waiting to be sent as push notifications (part 2 sends them).
create table public.outbox (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  pad_id uuid references public.pads(id) on delete cascade,
  kind text not null,
  title text not null,
  body text not null,
  url text not null default '/',
  created_at timestamptz not null default clock_timestamp()
);
create index on public.outbox(user_id, kind, created_at desc);

alter table public.profiles enable row level security;
alter table public.pads enable row level security;
alter table public.members enable row level security;
alter table public.pages enable row level security;
alter table public.blocks enable row level security;
alter table public.rounds enable row level security;
alter table public.answers enable row level security;
alter table public.games enable row level security;
alter table public.blocked enable row level security;
alter table public.reports enable row level security;
alter table public.join_attempts enable row level security;
alter table public.outbox enable row level security;

-- Internal helpers -----------------------------------------------------------

create function app.is_member(p_pad uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members where pad_id = p_pad and user_id = auth.uid());
$$;

create policy "members see their pad" on public.pads for select to authenticated using (app.is_member(id));

create function app.need_user() returns uuid
language plpgsql stable set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'signed_out'; end if;
  return auth.uid();
end $$;

create function app.need_member(p_pad uuid) returns uuid
language plpgsql stable set search_path = '' as $$
begin
  if app.need_user() is null or not app.is_member(p_pad) then raise exception 'not_member'; end if;
  return auth.uid();
end $$;

create function app.partner(p_pad uuid, p_user uuid) returns uuid
language sql stable set search_path = '' as $$
  select user_id from public.members where pad_id = p_pad and user_id <> p_user limit 1;
$$;

create function app.touch(p_pad uuid) returns void
language sql set search_path = '' as $$
  update public.pads set rev = rev + 1, updated_at = clock_timestamp() where id = p_pad;
$$;

-- Tells the partner something happened. Never contains what was written.
-- Notes are grouped: at most one note alert every 3 minutes. Game moves always go out.
create function app.notify(p_pad uuid, p_from uuid, p_kind text, p_body text, p_url text) returns void
language plpgsql set search_path = '' as $$
declare v_to uuid := app.partner(p_pad, p_from); v_name text;
begin
  if v_to is null then return; end if;
  if p_kind = 'note' and exists (select 1 from public.outbox where user_id = v_to and pad_id = p_pad
      and kind = 'note' and created_at > clock_timestamp() - interval '3 minutes') then return; end if;
  select name into v_name from public.profiles where id = p_from;
  insert into public.outbox(user_id, pad_id, kind, title, body, url)
    values (v_to, p_pad, p_kind, 'TwoPad', v_name || ' ' || p_body, p_url);
end $$;

create function app.make_code() returns text
language plpgsql volatile set search_path = '' as $$
declare a constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; c text; b bytea;
begin
  loop
    b := decode(replace(gen_random_uuid()::text, '-', ''), 'hex');
    -- bytes 0-5 of a v4 uuid are fully random; 248 = 8 * 31 keeps the letters evenly spread
    if get_byte(b,0) < 248 and get_byte(b,1) < 248 and get_byte(b,2) < 248 and get_byte(b,3) < 248 and get_byte(b,4) < 248 and get_byte(b,5) < 248 then
      select string_agg(substr(a, get_byte(b, i) % 31 + 1, 1), '' order by i) into c from generate_series(0, 5) i;
      if not exists (select 1 from public.pads where code = c) then return c; end if;
    end if;
  end loop;
end $$;

create function app.plain(t text) returns text
language sql immutable set search_path = '' as $$ select regexp_replace(lower(t), '[^a-z0-9]', '', 'g') $$;

-- Refuses threats, abuse and slurs before anything is saved, wherever people can type.
-- The same list is in src/lib/filter.ts. Keep the two in step.
create function app.clean() returns trigger
language plpgsql set search_path = '' as $$
declare t text := case tg_table_name
  when 'profiles' then to_jsonb(new) ->> 'name'
  when 'blocks' then to_jsonb(new) ->> 'text'
  when 'answers' then array_to_string(array(select jsonb_array_elements_text(to_jsonb(new) -> 'value')), E'\n')
  else coalesce(to_jsonb(new) ->> 'secret', '') || ' ' || ((to_jsonb(new) -> 'state') - 'strokes')::text end;
begin
  if t ~* '\y(kill (yo)?u(rself)?|kys|hang yourself|i(''| wi)ll hurt you|you deserve to die|go die|worthless (bitch|whore|slut)|stupid (bitch|whore|slut)|f+u+c+k+ you|c+u+n+t+|n[i1]gg(er|a)s?|f[a4]gg?ots?|k[i1]kes?|rape you)\y' then raise exception 'not_allowed'; end if;
  return new;
end $$;
create trigger clean before insert or update of name on public.profiles for each row execute function app.clean();
create trigger clean before insert or update of text on public.blocks for each row execute function app.clean();
create trigger clean before insert or update of value on public.answers for each row execute function app.clean();
create trigger clean before insert or update of state, secret on public.games for each row execute function app.clean();

create function app.release_due(p_pad uuid default null) returns void
language plpgsql set search_path = '' as $$
declare r record; v_page uuid;
begin
  for r in select id, pad_id, author from public.blocks
    where release_at <= now() and (p_pad is null or pad_id = p_pad) for update skip locked
  loop
    select id into v_page from public.pages where pad_id = r.pad_id and closed_at is null;
    update public.blocks set release_at = null, page_id = v_page, created_at = clock_timestamp(), updated_at = clock_timestamp() where id = r.id;
    perform app.touch(r.pad_id);
    perform app.notify(r.pad_id, r.author, 'note', 'left something on your pad', '/main');
  end loop;
end $$;

create function app.block_json(b public.blocks) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('id', b.id, 'kind', b.kind, 'text', b.text, 'done', b.done, 'data', b.data,
    'author', b.author, 'editor', b.editor, 'rev', b.rev, 'at', b.created_at, 'updatedAt', b.updated_at, 'releaseAt', b.release_at);
$$;

-- The one line the widget and the Play tab show. Keep in step with gameLine() in src/lib/rules.ts.
create function app.game_line(p_pad uuid, p_user uuid) returns jsonb
language plpgsql stable set search_path = '' as $$
declare g record; r record; v_partner uuid := app.partner(p_pad, p_user); v_mine boolean; v_theirs boolean;
begin
  select kind into g from public.games where pad_id = p_pad and status = 'active' and turn = p_user order by updated_at desc, id limit 1;
  if found then return jsonb_build_object('k', 'turn', 'game', g.kind); end if;
  for r in select id, kind from public.rounds where pad_id = p_pad order by created_at desc limit 20 loop
    v_mine := exists (select 1 from public.answers where round_id = r.id and user_id = p_user);
    v_theirs := exists (select 1 from public.answers where round_id = r.id and user_id = v_partner);
    if v_theirs and not v_mine then return jsonb_build_object('k', 'answered', 'game', r.kind); end if;
  end loop;
  select kind into g from public.games where pad_id = p_pad and status = 'active' order by updated_at desc, id limit 1;
  if found then return jsonb_build_object('k', 'waiting', 'game', g.kind); end if;
  return null;
end $$;

-- Pairing ----------------------------------------------------------------------

create function public.set_profile(p_name text) returns void
language sql security definer set search_path = '' as $$
  insert into public.profiles(id, name) values (app.need_user(), trim(p_name))
  on conflict (id) do update set name = excluded.name;
$$;

create function public.create_pad(p_tz text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := app.need_user(); v_pad uuid;
begin
  if (select count(*) from public.members where user_id = v_user) >= 100 then raise exception 'too_many_pads'; end if;
  insert into public.pads(code, code_expires, tz)
    values (app.make_code(), now() + interval '7 days', case when exists (select 1 from pg_timezone_names where name = p_tz) then p_tz else 'UTC' end)
    returning id into v_pad;
  insert into public.members(pad_id, user_id) values (v_pad, v_user);
  insert into public.pages(pad_id) values (v_pad);
  return v_pad;
end $$;

create function public.new_code(p_pad uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare v_code text;
begin
  perform app.need_member(p_pad);
  if (select count(*) from public.members where pad_id = p_pad) >= 2 then raise exception 'pad_full'; end if;
  v_code := app.make_code();
  update public.pads set code = v_code, code_expires = now() + interval '7 days' where id = p_pad;
  perform app.touch(p_pad);
  return v_code;
end $$;

-- Returns {ok, pad} or {ok:false, why}. It does not raise, so failed tries are counted.
create function public.join_pad(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := app.need_user(); v_pad uuid;
begin
  if not exists (select 1 from public.profiles where id = v_user) then raise exception 'no_profile'; end if;
  if (select count(*) from public.join_attempts where user_id = v_user and at > now() - interval '1 hour') >= 10 then
    return jsonb_build_object('ok', false, 'why', 'slow_down');
  end if;
  -- The row lock makes two people joining at the same moment queue up.
  select id into v_pad from public.pads where code = upper(regexp_replace(p_code, '[^A-Za-z0-9]', '', 'g')) and code_expires > now() for update;
  if v_pad is null or exists (
    select 1 from public.members m join public.blocked b
      on (b.blocker = m.user_id and b.target = v_user) or (b.blocker = v_user and b.target = m.user_id)
    where m.pad_id = v_pad) then
    insert into public.join_attempts(user_id) values (v_user);
    return jsonb_build_object('ok', false, 'why', 'bad_code');
  end if;
  if exists (select 1 from public.members where pad_id = v_pad and user_id = v_user) then
    return jsonb_build_object('ok', false, 'why', 'own_pad');
  end if;
  if (select count(*) from public.members where pad_id = v_pad) >= 2 then
    return jsonb_build_object('ok', false, 'why', 'pad_full');
  end if;
  insert into public.members(pad_id, user_id) values (v_pad, v_user);
  update public.pads set code = null, code_expires = null where id = v_pad;
  perform app.touch(v_pad);
  perform app.notify(v_pad, v_user, 'joined', 'joined your pad', '/main');
  return jsonb_build_object('ok', true, 'pad', v_pad);
end $$;

-- A second lock on "exactly two", whatever code inserts the row.
create function app.two_people() returns trigger
language plpgsql set search_path = '' as $$
begin
  perform 1 from public.pads where id = new.pad_id for update;
  if (select count(*) from public.members where pad_id = new.pad_id) >= 2 then raise exception 'pad_full'; end if;
  return new;
end $$;
create trigger two_people before insert on public.members for each row execute function app.two_people();

create function public.my_pads() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', m.pad_id, 'partner',
    (select p.name from public.profiles p where p.id = app.partner(m.pad_id, m.user_id))) order by m.joined_at), '[]'::jsonb)
  from public.members m where m.user_id = auth.uid();
$$;

-- Reading ----------------------------------------------------------------------

create function public.pad_snapshot(p_pad uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := app.need_member(p_pad); v_partner uuid; v_page uuid; v jsonb;
begin
  perform app.release_due(p_pad);
  v_partner := app.partner(p_pad, v_me);
  select id into v_page from public.pages where pad_id = p_pad and closed_at is null;
  select jsonb_build_object(
    'pad', (select jsonb_build_object('id', id, 'code', code, 'since', since, 'theme', theme, 'font', font, 'paper', paper, 'pack', pack,
        'today', (now() at time zone tz)::date, 'updatedAt', updated_at) from public.pads where id = p_pad),
    'me', (select jsonb_build_object('id', id, 'name', name) from public.profiles where id = v_me),
    'partner', (select jsonb_build_object('id', id, 'name', name) from public.profiles where id = v_partner),
    'widgetToken', (select widget_token from public.members where pad_id = p_pad and user_id = v_me),
    'pageId', v_page,
    'pages', (select count(*) from public.pages where pad_id = p_pad),
    'blocks', (select coalesce(jsonb_agg(app.block_json(b) order by b.created_at), '[]') from public.blocks b
        where b.pad_id = p_pad and ((b.page_id = v_page and b.release_at is null) or (b.release_at is not null and b.author = v_me))),
    'rounds', (select coalesce(jsonb_agg(x.j order by x.created_at desc), '[]') from (
        select r.created_at, jsonb_build_object('id', r.id, 'kind', r.kind, 'day', r.day, 'questions', to_jsonb(r.questions), 'startedBy', r.started_by, 'at', r.created_at,
          'mine', to_jsonb(a.value), 'theirs', case when a.value is not null then to_jsonb(t.value) end, 'theyAnswered', t.value is not null) as j
        from public.rounds r
        left join public.answers a on a.round_id = r.id and a.user_id = v_me
        left join public.answers t on t.round_id = r.id and t.user_id = v_partner
        where r.pad_id = p_pad order by r.created_at desc limit 60) x),
    'games', (select coalesce(jsonb_agg(x.j order by x.updated_at desc, x.id), '[]') from (
        select g.updated_at, g.id, jsonb_build_object('id', g.id, 'kind', g.kind, 'state', g.state, 'status', g.status, 'turn', g.turn, 'winner', g.winner,
          'startedBy', g.started_by, 'secret', case when g.started_by = v_me then g.secret end, 'at', g.created_at, 'updatedAt', g.updated_at) as j
        from public.games g where g.pad_id = p_pad order by g.updated_at desc, g.id limit 20) x),
    'score', (select jsonb_build_object('same', count(*) filter (where u.a = u.b), 'total', count(*))
        from public.rounds r
        join public.answers a on a.round_id = r.id and a.user_id = v_me
        join public.answers t on t.round_id = r.id and t.user_id = v_partner
        cross join lateral unnest(r.questions, a.value, t.value) as u(q, a, b)
        where r.pad_id = p_pad and u.q like 'c:%'),
    'line', app.game_line(p_pad, v_me)
  ) into v;
  return v;
end $$;

create function public.pad_history(p_pad uuid, p_limit int) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform app.need_member(p_pad);
  return (select coalesce(jsonb_agg(x.j order by x.closed_at desc), '[]') from (
    select g.closed_at, jsonb_build_object('id', g.id, 'closedAt', g.closed_at,
      'blocks', (select coalesce(jsonb_agg(app.block_json(b) order by b.created_at), '[]') from public.blocks b where b.page_id = g.id and b.release_at is null)) as j
    from public.pages g where g.pad_id = p_pad and g.closed_at is not null order by g.closed_at desc limit least(greatest(p_limit, 1), 10000)) x);
end $$;

-- What the widget may read, using its own long random token instead of the person's session.
-- Keep in step with toWidget() in src/lib/rules.ts.
create function public.widget_snapshot(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare m record; v_page uuid;
begin
  select pad_id, user_id into m from public.members where widget_token = p_token;
  if not found then return null; end if;
  select id into v_page from public.pages where pad_id = m.pad_id and closed_at is null;
  return (select jsonb_build_object(
    'v', 1,
    'partner', (select name from public.profiles where id = app.partner(p.id, m.user_id)),
    'theme', p.theme, 'font', p.font, 'paper', p.paper, 'since', p.since,
    'updatedAt', (select max(b.updated_at) from public.blocks b where b.page_id = v_page and b.release_at is null),
    'by', (select case when b.editor = m.user_id then 'You' else (select name from public.profiles where id = b.editor) end
        from public.blocks b where b.page_id = v_page and b.release_at is null order by b.updated_at desc limit 1),
    'lines', (select coalesce(jsonb_agg(jsonb_build_object('t', left(x.text, 160), 'c', x.kind = 'check', 'd', x.done, 'm', x.author = m.user_id) order by x.created_at desc), '[]')
        from (select * from public.blocks b where b.page_id = v_page and b.release_at is null and b.text <> '' and b.kind in ('text','check') order by b.created_at desc limit 8) x),
    'art', (select jsonb_build_object('k', b.kind, 'strokes', case when b.kind = 'doodle' then b.data->'strokes' end, 'thumb', case when b.kind = 'photo' then b.data->>'thumb' end)
        from public.blocks b where b.page_id = v_page and b.release_at is null and b.kind in ('doodle','photo') order by b.created_at desc limit 1),
    'line', app.game_line(p.id, m.user_id)
  ) from public.pads p where p.id = m.pad_id);
end $$;

-- Writing on the pad -------------------------------------------------------------

create function public.add_block(p_pad uuid, p_id uuid, p_kind text, p_text text, p_data jsonb default null, p_release_at timestamptz default null) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := app.need_member(p_pad); v_page uuid;
begin
  if pg_column_size(p_data) > 300000 then raise exception 'too_big'; end if;
  if p_release_at is not null and (p_release_at < now() or p_release_at > now() + interval '1 year') then raise exception 'bad_time'; end if;
  select id into v_page from public.pages where pad_id = p_pad and closed_at is null for share;
  if (select count(*) from public.blocks where page_id = v_page) >= 200 then raise exception 'page_full'; end if;
  insert into public.blocks(id, page_id, pad_id, kind, text, data, author, editor, release_at)
    values (p_id, v_page, p_pad, p_kind, trim(p_text), p_data, v_me, v_me, p_release_at)
    on conflict (id) do nothing;   -- a retry after a lost connection must not write twice
  if not found then return; end if;
  perform app.touch(p_pad);
  if p_release_at is null then perform app.notify(p_pad, v_me, 'note', 'left something on your pad', '/main'); end if;
end $$;

-- If the other person changed it first, nothing is overwritten and {ok:false} comes back.
create function public.save_block(p_id uuid, p_text text, p_rev int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare b public.blocks; v_me uuid;
begin
  select * into b from public.blocks where id = p_id for update;
  if not found then return jsonb_build_object('ok', false, 'why', 'gone'); end if;
  v_me := app.need_member(b.pad_id);
  if b.release_at is not null and b.author <> v_me then raise exception 'not_member'; end if;
  if b.rev <> p_rev and b.text <> trim(p_text) then return jsonb_build_object('ok', false, 'why', 'changed'); end if;
  update public.blocks set text = trim(p_text), editor = v_me, rev = rev + 1, updated_at = clock_timestamp() where id = p_id;
  perform app.touch(b.pad_id);
  return jsonb_build_object('ok', true);
end $$;

create function public.check_block(p_id uuid, p_done boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare v_pad uuid; v_me uuid;
begin
  select pad_id into v_pad from public.blocks where id = p_id and kind = 'check';
  if not found then return; end if;
  v_me := app.need_member(v_pad);
  update public.blocks set done = p_done, editor = v_me, updated_at = clock_timestamp() where id = p_id;
  perform app.touch(v_pad);
end $$;

create function public.delete_block(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_pad uuid;
begin
  select pad_id into v_pad from public.blocks where id = p_id;
  if not found then return; end if;
  perform app.need_member(v_pad);
  delete from public.blocks where id = p_id and (release_at is null or author = auth.uid());
  perform app.touch(v_pad);
end $$;

create function public.turn_page(p_pad uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_new uuid; v_old uuid;
begin
  perform app.need_member(p_pad);
  select id into v_old from public.pages where pad_id = p_pad and closed_at is null for update;
  if v_old is null or not exists (select 1 from public.blocks where page_id = v_old and release_at is null) then return; end if;
  update public.pages set closed_at = clock_timestamp() where id = v_old;
  insert into public.pages(pad_id) values (p_pad) returning id into v_new;
  update public.blocks set page_id = v_new where page_id = v_old and release_at is not null;
  perform app.touch(p_pad);
end $$;

create function public.set_pad(p_pad uuid, p_key text, p_value text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform app.need_member(p_pad);
  case p_key
    when 'since' then
      if p_value::date > (now() + interval '1 day')::date then raise exception 'bad_date'; end if;
      update public.pads set since = p_value::date where id = p_pad;
    when 'theme' then update public.pads set theme = p_value where id = p_pad;
    when 'font' then update public.pads set font = p_value where id = p_pad;
    when 'paper' then update public.pads set paper = p_value where id = p_pad;
    when 'pack' then update public.pads set pack = p_value where id = p_pad;
    else raise exception 'bad_key';
  end case;
  perform app.touch(p_pad);
end $$;

-- Questions and picks --------------------------------------------------------------

create function public.open_round(p_pad uuid, p_kind text, p_questions text[]) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := app.need_member(p_pad); v_day date; v_id uuid;
begin
  if p_kind = 'daily' then
    if cardinality(p_questions) <> 1 then raise exception 'bad_round'; end if;
    select (now() at time zone tz)::date into v_day from public.pads where id = p_pad;
    insert into public.rounds(pad_id, kind, day, questions, started_by) values (p_pad, 'daily', v_day, p_questions, v_me)
      on conflict (pad_id, day) where kind = 'daily' do nothing;
    select id into v_id from public.rounds where pad_id = p_pad and kind = 'daily' and day = v_day;
  else
    insert into public.rounds(pad_id, kind, questions, started_by) values (p_pad, p_kind, p_questions, v_me) returning id into v_id;
  end if;
  perform app.touch(p_pad);
  return v_id;
end $$;

create function public.answer_round(p_round uuid, p_value text[]) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.rounds; v_me uuid; v_both boolean;
begin
  select * into r from public.rounds where id = p_round for update;
  if not found then raise exception 'not_member'; end if;
  v_me := app.need_member(r.pad_id);
  if cardinality(p_value) is distinct from cardinality(r.questions) or exists (
      select 1 from unnest(r.questions, p_value) as u(q, v) where v is null or trim(v) = '' or char_length(v) > 500 or (q like 'c:%' and v not in ('0','1')))
    then raise exception 'bad_answer'; end if;
  insert into public.answers(round_id, user_id, value) values (p_round, v_me, p_value) on conflict do nothing;
  if not found then return; end if;   -- the first answer counts
  v_both := (select count(*) from public.answers where round_id = p_round) >= 2;
  perform app.touch(r.pad_id);
  perform app.notify(r.pad_id, v_me, 'game', case
    when v_both then 'answered too. See both answers'
    when r.kind = 'daily' then 'answered today''s question. Your turn'
    else 'made their picks. Your turn' end, '/round/' || p_round);
end $$;

-- Games ------------------------------------------------------------------------------

create function public.start_game(p_pad uuid, p_kind text, p_payload jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := app.need_member(p_pad); v_partner uuid; v_id uuid; w text;
begin
  v_partner := app.partner(p_pad, v_me);
  if v_partner is null then raise exception 'no_partner'; end if;
  if pg_column_size(p_payload) > 300000 then raise exception 'too_big'; end if;
  if p_kind = 'ttt' then
    insert into public.games(pad_id, kind, state, turn, started_by) values (p_pad, 'ttt', '{"b":"---------"}', v_me, v_me) returning id into v_id;
  elsif p_kind = 'chain' then
    w := lower(trim(p_payload->>'w'));
    if w is null or w !~ '^[a-z]{3,20}$' then raise exception 'bad_word'; end if;
    insert into public.games(pad_id, kind, state, turn, started_by)
      values (p_pad, 'chain', jsonb_build_object('words', jsonb_build_array(jsonb_build_object('w', w, 'by', v_me))), v_partner, v_me) returning id into v_id;
    perform app.notify(p_pad, v_me, 'game', 'started a word chain. Your turn', '/game/' || v_id);
  elsif p_kind = 'drawing' then
    w := lower(trim(p_payload->>'word'));
    if w is null or w !~ '^[a-z][a-z ]{1,23}$' or jsonb_typeof(p_payload->'strokes') is distinct from 'array' or jsonb_array_length(p_payload->'strokes') = 0 then raise exception 'bad_drawing'; end if;
    insert into public.games(pad_id, kind, state, secret, turn, started_by)
      values (p_pad, 'drawing', jsonb_build_object('strokes', p_payload->'strokes', 'guesses', '[]'::jsonb, 'hint', regexp_replace(w, '[a-z]', '_', 'g')), w, v_partner, v_me) returning id into v_id;
    perform app.notify(p_pad, v_me, 'game', 'drew something. Can you guess it?', '/game/' || v_id);
  elsif p_kind = 'quiz' then
    if coalesce((p_payload->>'total')::int, 0) not between 1 and 10 or coalesce((p_payload->>'score')::int, -1) not between 0 and (p_payload->>'total')::int then raise exception 'bad_quiz'; end if;
    insert into public.games(pad_id, kind, state, status, started_by)
      values (p_pad, 'quiz', jsonb_build_object('score', (p_payload->>'score')::int, 'total', (p_payload->>'total')::int), 'done', v_me) returning id into v_id;
    perform app.notify(p_pad, v_me, 'game', format('got %s of %s right in the love quiz about you', p_payload->>'score', p_payload->>'total'), '/main');
  else raise exception 'bad_game';
  end if;
  perform app.touch(p_pad);
  return v_id;
end $$;

create function public.move_game(p_game uuid, p_move jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare g public.games; v_me uuid; v_partner uuid; b text; m text; i int; w text; prev text; words jsonb; v_right boolean;
begin
  select * into g from public.games where id = p_game for update;
  if not found then raise exception 'not_member'; end if;
  v_me := app.need_member(g.pad_id);
  v_partner := app.partner(g.pad_id, v_me);
  if g.status = 'done' then raise exception 'game_over'; end if;
  if g.turn is distinct from v_me then raise exception 'not_your_turn'; end if;

  if g.kind = 'ttt' then
    b := g.state->>'b';
    i := (p_move->>'i')::int;
    if i is null or i not between 0 and 8 or substr(b, i + 1, 1) <> '-' then raise exception 'bad_move'; end if;
    m := case when g.started_by = v_me then 'x' else 'o' end;
    b := overlay(b placing m from i + 1 for 1);
    g.state := jsonb_build_object('b', b);
    if exists (select 1 from (values (1,2,3),(4,5,6),(7,8,9),(1,4,7),(2,5,8),(3,6,9),(1,5,9),(3,5,7)) l(x,y,z)
        where substr(b,x,1) = m and substr(b,y,1) = m and substr(b,z,1) = m) then
      g.status := 'done'; g.winner := v_me;
    elsif position('-' in b) = 0 then g.status := 'done';
    end if;
  elsif g.kind = 'chain' then
    if (p_move->>'end') = 'true' then g.status := 'done';
    else
      words := g.state->'words';
      prev := words->-1->>'w';
      w := lower(trim(p_move->>'w'));
      if w is null or w !~ '^[a-z]{3,20}$' then raise exception 'bad_word'; end if;
      if left(w, 1) <> right(prev, 1) then raise exception 'wrong_letter'; end if;
      if exists (select 1 from jsonb_array_elements(words) e where e->>'w' = w) then raise exception 'used_word'; end if;
      words := words || jsonb_build_array(jsonb_build_object('w', w, 'by', v_me));
      g.state := jsonb_build_object('words', words);
      if jsonb_array_length(words) >= 100 then g.status := 'done'; end if;
    end if;
  elsif g.kind = 'drawing' then
    w := trim(left(p_move->>'g', 40));
    if w is null or app.plain(w) = '' then raise exception 'bad_word'; end if;
    v_right := app.plain(w) = app.plain(g.secret);
    g.state := jsonb_set(g.state, '{guesses}', (g.state->'guesses') || to_jsonb(w));
    if v_right or jsonb_array_length(g.state->'guesses') >= 5 then
      g.status := 'done';
      g.winner := case when v_right then v_me end;
      g.state := g.state || jsonb_build_object('word', g.secret);
    end if;
  end if;

  if g.status = 'done' then g.turn := null;
  elsif g.kind <> 'drawing' then g.turn := v_partner;   -- the guesser keeps guessing
  end if;
  update public.games set state = g.state, status = g.status, winner = g.winner, turn = g.turn, updated_at = clock_timestamp() where id = g.id;
  perform app.touch(g.pad_id);
  perform app.notify(g.pad_id, v_me, 'game', case
    when g.kind = 'drawing' and g.status = 'done' then case when g.winner is null then 'ran out of guesses for your drawing' else 'guessed your drawing' end
    when g.kind = 'drawing' then 'took a guess at your drawing'
    when g.status = 'done' then 'finished your game. See how it ended'
    else 'made a move. Your turn' end, '/game/' || g.id);
end $$;

-- Safety -----------------------------------------------------------------------------

create function public.unpair(p_pad uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform app.need_member(p_pad);
  delete from public.pads where id = p_pad;   -- everything on the pad goes with it
end $$;

create function public.block_partner(p_pad uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := app.need_member(p_pad); v_partner uuid;
begin
  v_partner := app.partner(p_pad, v_me);
  if v_partner is not null then
    insert into public.blocked(blocker, target) values (v_me, v_partner) on conflict do nothing;
    -- and every other pad these two share
    delete from public.pads p where app.is_member(p.id) and app.partner(p.id, v_me) = v_partner;
  end if;
  delete from public.pads where id = p_pad;
end $$;

create function public.report(p_pad uuid, p_block uuid, p_reason text, p_details text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := app.need_member(p_pad);
begin
  if (select count(*) from public.reports where reporter = v_me and created_at > now() - interval '1 day') >= 20 then raise exception 'slow_down'; end if;
  insert into public.reports(reporter, target, reason, details, content)
    values (v_me, app.partner(p_pad, v_me), p_reason, left(p_details, 1000),
      (select app.block_json(b) from public.blocks b where b.id = p_block and b.pad_id = p_pad));
end $$;

create function public.delete_account() returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := app.need_user();
begin
  delete from public.pads p where exists (select 1 from public.members m where m.pad_id = p.id and m.user_id = v_me);
  delete from auth.users where id = v_me;   -- profile, tokens and blocks list go with it
end $$;

-- Push tokens ---------------------------------------------------------------------------

create function public.set_push_token(p_token text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_me uuid := app.need_user();
begin
  if p_token is not null and (p_token !~ '^Expo(nent)?PushToken\[.+\]$' or char_length(p_token) > 200) then raise exception 'bad_token'; end if;
  update public.profiles set expo_token = null where expo_token = p_token and id <> v_me;   -- one phone, one person
  update public.profiles set expo_token = p_token where id = v_me;
end $$;

-- Called by the widget itself on iOS 26 and later.
create function public.set_widget_push(p_token text, p_push text) returns void
language sql security definer set search_path = '' as $$
  update public.profiles set widget_push_token = p_push
  where id = (select user_id from public.members where widget_token = p_token) and p_push ~ '^[0-9a-f]{32,400}$';
$$;

-- Permissions ------------------------------------------------------------------------------

revoke all on all tables in schema public from anon, authenticated;
grant select on public.pads to authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema app from public;
grant usage on schema app to authenticated;
grant execute on function app.is_member(uuid) to authenticated;
grant execute on function
  public.set_profile(text), public.create_pad(text), public.new_code(uuid), public.join_pad(text), public.my_pads(),
  public.pad_snapshot(uuid), public.pad_history(uuid, int), public.add_block(uuid, uuid, text, text, jsonb, timestamptz),
  public.save_block(uuid, text, int), public.check_block(uuid, boolean), public.delete_block(uuid), public.turn_page(uuid),
  public.set_pad(uuid, text, text), public.open_round(uuid, text, text[]), public.answer_round(uuid, text[]),
  public.start_game(uuid, text, jsonb), public.move_game(uuid, jsonb), public.unpair(uuid), public.block_partner(uuid),
  public.report(uuid, uuid, text, text), public.delete_account(), public.set_push_token(text)
  to authenticated;
grant execute on function public.widget_snapshot(text), public.set_widget_push(text, text) to anon, authenticated;

-- Live updates and photos --------------------------------------------------------------------

alter publication supabase_realtime add table public.pads;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
  values ('pad-photos', 'pad-photos', false, 3145728, array['image/jpeg']);

create function app.can_photo(p_name text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.members where pad_id::text = split_part(p_name, '/', 1) and user_id = auth.uid());
$$;
revoke execute on function app.can_photo(text) from public;
grant execute on function app.can_photo(text) to authenticated;
create policy "pad photos: see" on storage.objects for select to authenticated using (bucket_id = 'pad-photos' and app.can_photo(name));
create policy "pad photos: add" on storage.objects for insert to authenticated with check (bucket_id = 'pad-photos' and app.can_photo(name));
create policy "pad photos: remove" on storage.objects for delete to authenticated using (bucket_id = 'pad-photos' and app.can_photo(name));
