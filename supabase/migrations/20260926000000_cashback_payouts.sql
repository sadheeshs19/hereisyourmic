-- Cashback payouts via Razorpay Payouts (UPI).

-- Where to send a user's cashback.
alter table public.profiles
  add column if not exists upi_id text;

-- Payout lifecycle for a completed challenge:
--   pending    → challenge finished, user hasn't claimed yet
--   processing → payout created in Razorpay, waiting on the webhook
--   paid       → payout.processed received
--   failed     → payout.failed / payout.reversed received
alter table public.challenges
  add column if not exists payout_status text not null default 'pending',
  add column if not exists razorpay_payout_id text;

alter table public.challenges
  drop constraint if exists challenges_payout_status_check;
alter table public.challenges
  add constraint challenges_payout_status_check
  check (payout_status in ('pending', 'processing', 'paid', 'failed'));

create index if not exists challenges_razorpay_payout_id_idx
  on public.challenges (razorpay_payout_id);

-- Users update their own challenge rows from the browser-scoped client (e.g. when
-- saving a daily take), so RLS alone can't stop someone from flipping a 'paid' or
-- 'failed' challenge back to 'pending' and claiming again. Only the service role
-- (our /api/payout route and the Razorpay webhook) may touch payout fields.
create or replace function public.protect_challenge_payout_fields()
returns trigger
language plpgsql
as $$
begin
  if coalesce(auth.role(), '') <> 'service_role'
     and (new.payout_status is distinct from old.payout_status
          or new.razorpay_payout_id is distinct from old.razorpay_payout_id) then
    raise exception 'payout fields can only be changed by the server';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_challenge_payout_fields on public.challenges;
create trigger protect_challenge_payout_fields
  before update on public.challenges
  for each row execute function public.protect_challenge_payout_fields();
