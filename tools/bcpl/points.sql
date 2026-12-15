-- Book Cricket Premier League: Pickle Points entry and prizes. Apply only when BCPL ships (it changes every balance's math).
-- A Premier season costs 2 points (2 seasons a day at most). Making the playoffs pays 2 back; winning the trophy pays 7 in all (net +5).
-- Payouts count as earned points (they lift the all-time board like any earning); fees count as spent.
-- A season is paid once, and only 90 seconds or more after entry. Like drops, the result is the player's own report, so the caps keep it small.

create table if not exists public.pp_bcpl (
  id bigint generated always as identity primary key,
  code text not null references public.pp_codes(code) on delete cascade,
  team text not null,
  day date not null default public.pa_central_today(),
  created_at timestamptz not null default now(),
  stage text,
  finished_at timestamptz,
  payout int not null default 0
);
create index if not exists pp_bcpl_code on public.pp_bcpl (code, day);
alter table public.pp_bcpl enable row level security;
revoke all on public.pp_bcpl from anon, authenticated;

create or replace function public.pp_bcpl_enter(p_code text, p_secret text, p_team text) returns json
language plpgsql security definer set search_path to '' as $$
declare e record; d date := public.pa_central_today(); n int; new_id bigint;
begin
  if not public.pp_key_ok(p_code, p_secret) then raise exception 'Unknown player' using errcode = '22023'; end if;
  if not public.bcpl_team_ok(p_team) then raise exception 'Bad team' using errcode = '22023'; end if;
  perform 1 from public.pp_codes where code = p_code for update;
  select count(*) into n from public.pp_bcpl where code = p_code and day = d;
  if n >= 2 then raise exception 'Two Premier seasons a day' using errcode = 'P0001'; end if;
  select * into e from public.pp_earned(p_code);
  if e.balance < 2 then raise exception 'Needs 2 points' using errcode = 'P0001'; end if;
  insert into public.pp_bcpl (code, team, day) values (p_code, p_team, d) returning id into new_id;
  return json_build_object('id', new_id, 'points', e.balance - 2, 'today', n + 1);
end $$;

create or replace function public.pp_bcpl_finish(p_code text, p_secret text, p_id bigint, p_stage text) returns json
language plpgsql security definer set search_path to '' as $$
declare r record; pay int;
begin
  if not public.pp_key_ok(p_code, p_secret) then raise exception 'Unknown player' using errcode = '22023'; end if;
  if p_stage not in ('league', 'playoffs', 'champion') then raise exception 'Bad stage' using errcode = '22023'; end if;
  select * into r from public.pp_bcpl where id = p_id and code = p_code for update;
  if not found then raise exception 'Unknown season' using errcode = 'P0001'; end if;
  if r.stage is not null then
    return json_build_object('payout', r.payout, 'again', true, 'points', (select balance from public.pp_earned(p_code)));
  end if;
  pay := case p_stage when 'champion' then 7 when 'playoffs' then 2 else 0 end;
  if pay > 0 and r.created_at > now() - interval '90 seconds' then raise exception 'Too quick' using errcode = 'P0001'; end if;
  update public.pp_bcpl set stage = p_stage, payout = pay, finished_at = now() where id = p_id;
  return json_build_object('payout', pay, 'points', (select balance from public.pp_earned(p_code)));
end $$;

-- Same columns as before. earned now includes BCPL payouts and spent includes BCPL fees.
create or replace function public.pp_earned(p_code text)
 returns table(friends integer, play integer, board integer, earned integer, spent integer, balance integer, play_today integer)
 language sql stable security definer set search_path to '' as $function$
  with f as (select count(*)::int n from public.pp_referrals where code = p_code),
  p as (select coalesce(sum(least(w, 20)), 0)::int n from (
          select sum(case when game = 'pickle-wrapped' and day between date '2026-12-15' and date '2026-12-31' then 4 else 2 end) w
          from public.pp_plays where code = p_code group by day) x),
  pt as (select count(*)::int n from public.pp_plays where code = p_code and day = public.pa_central_today()),
  b as (select 10 * count(*)::int n from public.pp_boards bb
        join public.scores me on me.game = bb.game and me.day = bb.day and lower(me.nickname) = bb.nick
        where bb.code = p_code and bb.day < date '2026-11-29'
          and (select count(*) from public.scores s where s.game = bb.game and s.day = bb.day and s.score > me.score) < 3),
  bc as (select coalesce(sum(payout), 0)::int pay, (2 * count(*))::int fee from public.pp_bcpl where code = p_code),
  s as (select ((select coalesce(sum(public.pp_price(item)), 0) from public.pp_claims where code = p_code and status <> 'cancelled')
             + (select coalesce(sum(public.pp_car_price(car)), 0) from public.pp_garage where code = p_code))::int n)
  select f.n, p.n, b.n, 50 * f.n + p.n + b.n + bc.pay, s.n + bc.fee, 50 * f.n + p.n + b.n + bc.pay - s.n - bc.fee, pt.n from f, p, pt, b, bc, s $function$;

create or replace function public.pp_stats(p_code text) returns json language sql stable security definer set search_path to '' as $function$
  select json_build_object('code', c.code, 'nickname', c.nickname,
    'friends', e.friends, 'today', (select count(*) from public.pp_referrals r where r.code = c.code and r.created_at > now() - interval '1 day'),
    'play', e.play, 'board', e.board, 'bcpl', (select coalesce(sum(payout), 0) from public.pp_bcpl x where x.code = c.code),
    'earned', e.earned, 'spent', e.spent, 'points', e.balance, 'play_today', e.play_today)
  from public.pp_codes c, public.pp_earned(c.code) e where c.code = p_code $function$;

grant execute on function public.pp_bcpl_enter(text, text, text), public.pp_bcpl_finish(text, text, bigint, text) to anon, authenticated;
