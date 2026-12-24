-- TwoPad backend, part 2: push notifications and scheduled notes.
-- Uses pg_net and pg_cron, which are included in Supabase's free plan.

create extension if not exists pg_net;
create extension if not exists pg_cron;

-- Optional settings for WidgetKit push. Leave the table empty to skip it.
create table app.config (key text primary key, value text not null);
revoke all on app.config from public, anon, authenticated;

create function app.send_push() returns trigger
language plpgsql security definer set search_path = '' as $$
declare p record; v_url text; v_secret text;
begin
  select expo_token, widget_push_token into p from public.profiles where id = new.user_id;
  if p.expo_token is not null then
    -- Expo's push service is free. mutableContent wakes the small extension that asks iOS to redraw the widget.
    perform net.http_post(
      url := 'https://exp.host/--/api/v2/push/send',
      headers := '{"Content-Type":"application/json"}'::jsonb,
      body := jsonb_build_object('to', p.expo_token, 'title', new.title, 'body', new.body, 'sound', 'default',
        'mutableContent', true, 'data', jsonb_build_object('url', new.url, 'pad', new.pad_id)));
  end if;
  if p.widget_push_token is not null then
    select value into v_url from app.config where key = 'widget_push_url';
    select value into v_secret from app.config where key = 'widget_push_secret';
    if v_url is not null and v_secret is not null then
      perform net.http_post(url := v_url, headers := jsonb_build_object('Content-Type', 'application/json', 'x-twopad-secret', v_secret),
        body := jsonb_build_object('token', p.widget_push_token));
    end if;
  end if;
  return new;
exception when others then
  return new;   -- a push problem must never stop someone writing on the pad
end $$;
revoke execute on function app.send_push() from public;
create trigger send_push after insert on public.outbox for each row execute function app.send_push();

select cron.schedule('twopad-scheduled-notes', '* * * * *', 'select app.release_due()');
select cron.schedule('twopad-tidy', '17 3 * * *', $$
  delete from public.outbox where created_at < now() - interval '2 days';
  delete from public.join_attempts where at < now() - interval '2 days';
$$);
