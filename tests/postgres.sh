#!/usr/bin/env bash
# Two things the quick tests cannot show, on a real PostgreSQL server with several connections:
# a race to use one invite code, and part 2 of the backend (alerts and scheduled notes).
# Supabase's pg_net and pg_cron are replaced by stand-ins that write down what they were asked to do.
set -euo pipefail
cd "$(dirname "$0")/.."
BIN=$(ls -d /usr/lib/postgresql/*/bin | sort -V | tail -1)
D=$(mktemp -d); PORT=54329
run() { if [ "$(id -u)" = 0 ]; then su postgres -s /bin/bash -c "$1"; else bash -c "$1"; fi; }
[ "$(id -u)" = 0 ] && chown postgres "$D"
stop() { run "$BIN/pg_ctl -D $D/db -m immediate stop" >/dev/null 2>&1 || true; rm -rf "$D"; }
trap stop EXIT
run "$BIN/initdb -U postgres -A trust -D $D/db" >/dev/null
run "$BIN/pg_ctl -D $D/db -w -l $D/log -o '-p $PORT -k $D -c listen_addresses=' start" >/dev/null
q() { "$BIN/psql" -h "$D" -p $PORT -U postgres -XqAt -v ON_ERROR_STOP=1 "$@"; }
as() { q -c "set role authenticated" -c "set request.uid='00000000-0000-4000-8000-0000000000$1'" -c "$2"; }
is() { if [ "$2" = "$3" ]; then echo "ok   $1"; else echo "FAIL $1: expected '$3', got '$2'"; exit 1; fi; }

q -f tests/shim.sql >/dev/null
q -f supabase/migrations/0001_twopad.sql >/dev/null
q -c "create schema net; create table net.sent(url text, headers jsonb, body jsonb);
  create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds int default 5000) returns bigint language sql as 'insert into net.sent values (url, headers, body); select 1::bigint';
  create schema cron; create table cron.job(name text, schedule text, command text);
  create function cron.schedule(a text, b text, c text) returns bigint language sql as 'insert into cron.job values (a,b,c); select 1::bigint';"
grep -v '^create extension' supabase/migrations/0002_push_and_schedule.sql | q >/dev/null
q -c "insert into auth.users select ('00000000-0000-4000-8000-0000000000'||n)::uuid from generate_series(10,40) n" 
for n in $(seq 10 40); do echo "set role authenticated; set request.uid='00000000-0000-4000-8000-0000000000$n'; select set_profile('P$n'); reset role;"; done | q >/dev/null

as 10 "select create_pad('Europe/London')" >/dev/null
PAD=$(q -c "select id from pads"); CODE=$(q -c "select code from pads")
for n in $(seq 11 30); do (as $n "select join_pad('$CODE')" >/dev/null 2>&1 || true) & done; wait
is "20 people race for one code, one gets in" "$(q -c "select count(*) from members where pad_id='$PAD'")" 2
MATE=$(q -c "select right(user_id::text,2) from members where pad_id='$PAD' and user_id::text not like '%10'")

as $MATE "select set_push_token('ExponentPushToken[abc]')" >/dev/null
q -c "truncate net.sent" -c "truncate outbox"
as 10 "select add_block('$PAD', gen_random_uuid(), 'text', 'a secret note', null, null)" >/dev/null
is "a new note sends one alert to the partner" "$(q -c "select count(*)||' '||min(body->>'to')||' '||min(body->>'mutableContent') from net.sent")" "1 ExponentPushToken[abc] true"
is "the alert does not contain the note" "$(q -c "select count(*) from net.sent where body::text like '%secret%'")" 0
q -c "alter function net.http_post(text,jsonb,jsonb,jsonb,int) rename to broken"
q -c "truncate outbox"
as 10 "select add_block('$PAD', gen_random_uuid(), 'text', 'still saved', null, null)" >/dev/null
is "a push fault never blocks a note" "$(q -c "select count(*) from blocks where text='still saved'")" 1
q -c "alter function net.broken(text,jsonb,jsonb,jsonb,int) rename to http_post"

as 10 "select add_block('$PAD', gen_random_uuid(), 'text', 'for later', null, now() + interval '1 day')" >/dev/null
is "a scheduled note is hidden from the partner" "$(as $MATE "select count(*) from jsonb_array_elements(pad_snapshot('$PAD')->'blocks') b where b->>'text'='for later'")" 0
q -c "update blocks set release_at = now() - interval '1 minute' where text='for later'" -c "truncate outbox" -c "truncate net.sent"
q -c "$(q -c "select command from cron.job where name='twopad-scheduled-notes'")" >/dev/null
is "it opens when the timer runs" "$(as $MATE "select count(*) from jsonb_array_elements(pad_snapshot('$PAD')->'blocks') b where b->>'text'='for later'")" 1
is "and the partner is told once" "$(q -c "select count(*) from net.sent")" 1
q -c "$(q -c "select command from cron.job where name='twopad-tidy'")"
is "the nightly tidy runs" ok ok
