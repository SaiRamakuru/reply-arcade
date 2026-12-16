-- Pickle Housie rooms: a host makes a room, shares a link or 4-letter code, up to 50 players join.
-- Everyone gets their own ticket. Calls run on the server clock (one every few seconds), so every phone hears the same number.
-- Claims are checked here against the server's calls: the first valid claim for each prize wins it, one winner per prize.
-- The host can invite any of the 8 house pickles from Pickle TV (Dilly, Gerry, Bea, Dylan, Ravi, Hallie, Vince, Pip) into a game,
-- with friends or alone. If only one real player is in the room and the host invited none, all 8 play. They claim 2 calls after their ticket completes a prize, so a quick player beats them.
-- A seat is held by a random token the browser keeps (stored here only as a sha256 hash). Players give a nickname, nothing else.
-- Tables have RLS on and no policies: the page only talks to the housie_room_* functions. Old rooms are deleted after 12 hours.

create table if not exists public.housie_rooms (
  room text primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  ip_hash text,
  host int not null default 1,
  ver int not null default 0,
  game int not null default 0,
  status text not null default 'lobby' check (status in ('lobby', 'live', 'done')),
  seq int[],
  start_at timestamptz,
  call_ms int not null default 4000,
  house jsonb,
  pickles text[],   -- house pickles the host invited (null or empty: none)
  hplay text[]      -- house pickles playing the current game
);
create table if not exists public.housie_seats (
  room text not null references public.housie_rooms(room) on delete cascade,
  seat int not null check (seat between 1 and 50),
  token_hash text not null,
  nick text not null,
  ticket int[],
  tgame int not null default 0,
  seen_at timestamptz not null default now(),
  primary key (room, seat)
);
create table if not exists public.housie_prizes (
  room text not null references public.housie_rooms(room) on delete cascade,
  game int not null,
  prize text not null check (prize in ('five', 'top', 'mid', 'bot', 'full')),
  seat int,
  who text not null,
  house boolean not null default false,
  call int not null,
  won_at timestamptz not null default now(),
  primary key (room, game, prize)
);
comment on table public.housie_rooms is 'Pickle Housie rooms (up to 50 players). Reached only through housie_room_* functions. Deleted 12 hours after last use.';
comment on table public.housie_seats is 'Pickle Housie room seats: nickname, ticket, token hash. No other player data.';
comment on table public.housie_prizes is 'Pickle Housie room prizes: one winner per prize per game.';
alter table public.housie_rooms enable row level security;
alter table public.housie_seats enable row level security;
alter table public.housie_prizes enable row level security;
revoke all on public.housie_rooms, public.housie_seats, public.housie_prizes from anon, authenticated;

create or replace function public.housie_hash(p_token text) returns text language sql immutable set search_path to '' as $$
  select encode(extensions.digest(coalesce(p_token, '') || ':housie', 'sha256'), 'hex') $$;

-- A standard Housie ticket: 3 rows x 9 columns, 5 numbers per row, every column used, column c holds c*10..c*10+9 (1-9, 80-90).
-- Returned row by row as 27 ints, 0 for a blank.
create or replace function public.housie_ticket() returns int[] language plpgsql volatile set search_path to '' as $$
declare t int[] := array_fill(0, array[27]); cols int[]; used int[]; r int; c int; k int; lo int; hi int; nums int[]; i int; guard int := 0;
begin
  loop
    guard := guard + 1;
    t := array_fill(0, array[27]); used := array_fill(0, array[9]);
    for r in 0..2 loop
      select array_agg(x order by x) into cols from (select x from generate_series(0, 8) x order by random() limit 5) s;
      foreach c in array cols loop t[r * 9 + c + 1] := 1; used[c + 1] := used[c + 1] + 1; end loop;
    end loop;
    exit when 0 <> all(used) or guard > 200;
  end loop;
  for c in 0..8 loop
    k := used[c + 1];
    lo := case when c = 0 then 1 else c * 10 end; hi := case when c = 8 then 90 else c * 10 + 9 end;
    select array_agg(x order by x) into nums from (select x from generate_series(lo, hi) x order by random() limit k) s;
    i := 1;
    for r in 0..2 loop
      if t[r * 9 + c + 1] = 1 then t[r * 9 + c + 1] := nums[i]; i := i + 1; end if;
    end loop;
  end loop;
  return t;
end $$;

-- Numbers a prize needs from a ticket, or for 'five' every number (any 5 will do).
create or replace function public.housie_need(p_ticket int[], p_prize text) returns int[] language sql immutable set search_path to '' as $$
  select coalesce(array_agg(n), '{}') from unnest(p_ticket) with ordinality u(n, i)
  where n > 0 and (p_prize in ('five', 'full') or (p_prize = 'top' and i <= 9) or (p_prize = 'mid' and i between 10 and 18) or (p_prize = 'bot' and i >= 19)) $$;

-- The call on which a ticket first has a prize: the 5th called number for Early Five, else the last of the numbers it needs.
create or replace function public.housie_done_at(p_ticket int[], p_seq int[], p_prize text) returns int language sql immutable set search_path to '' as $$
  select case when p_prize = 'five' then (select p from (select array_position(p_seq, n) p from unnest(public.housie_need(p_ticket, 'five')) n order by 1 limit 5) s order by p desc limit 1)
              else (select max(array_position(p_seq, n)) from unnest(public.housie_need(p_ticket, p_prize)) n) end $$;

-- How many numbers have been called right now (0 before the first call, at most 90).
create or replace function public.housie_count(p_status text, p_start timestamptz, p_ms int) returns int language sql stable set search_path to '' as $$
  select case when p_status = 'lobby' or p_start is null or now() < p_start then 0
              else least(90, floor(extract(epoch from (now() - p_start)) * 1000 / p_ms)::int + 1) end $$;

create or replace function public.housie_seat_of(p_room text, p_token text) returns int language sql stable security definer set search_path to '' as $$
  select seat from public.housie_seats where room = upper(btrim(coalesce(p_room, ''))) and token_hash = public.housie_hash(p_token) $$;

create or replace function public.housie_nick(p_nick text) returns text language sql immutable set search_path to '' as $$
  select left(btrim(regexp_replace(regexp_replace(coalesce(p_nick, ''), '[<>&"''`\\[:cntrl:]]', '', 'g'), '\s+', ' ', 'g')), 16) $$;

-- Hand the house pickles' prizes over once the calls reach them, and close the game when all 5 prizes are gone
-- or 20 seconds after the 90th call. Returns true if anything changed.
create or replace function public.housie_settle(p_room text) returns boolean language plpgsql volatile security definer set search_path to '' as $$
declare r record; cnt int; k text; h jsonb; changed boolean := false; n int;
begin
  -- cheap check first (no lock): every poll calls this, so only lock the room when there is something to do
  select * into r from public.housie_rooms where room = p_room;
  if not found or r.status <> 'live' then return false; end if;
  cnt := public.housie_count(r.status, r.start_at, r.call_ms);
  select count(*) into n from public.housie_prizes where room = p_room and game = r.game;
  if n < 5 and now() <= r.start_at + make_interval(secs => (90 * r.call_ms + 20000) / 1000.0)
     and not exists (select 1 from jsonb_each(coalesce(r.house, '{}'::jsonb)) e where (e.value->>'call')::int <= cnt
                     and not exists (select 1 from public.housie_prizes p where p.room = p_room and p.game = r.game and p.prize = e.key)) then
    return false;
  end if;
  select * into r from public.housie_rooms where room = p_room for update;
  if r.status <> 'live' then return false; end if;
  cnt := public.housie_count(r.status, r.start_at, r.call_ms);
  if r.house is not null then
    for k, h in select * from jsonb_each(r.house) loop
      if (h->>'call')::int <= cnt then
        insert into public.housie_prizes (room, game, prize, seat, who, house, call) values (p_room, r.game, k, null, h->>'who', true, (h->>'call')::int)
          on conflict do nothing;
        get diagnostics n = row_count; if n > 0 then changed := true; end if;
      end if;
    end loop;
  end if;
  select count(*) into n from public.housie_prizes where room = p_room and game = r.game;
  if n >= 5 or now() > r.start_at + make_interval(secs => (90 * r.call_ms + 20000) / 1000.0) then
    update public.housie_rooms set status = 'done' where room = p_room; changed := true;
  end if;
  if changed then update public.housie_rooms set ver = ver + 1, updated_at = now() where room = p_room; end if;
  return changed;
end $$;

-- What a player sees. Players list only when p_ver differs from the room's version (saves bandwidth on every poll).
-- calls holds the numbers called so far plus the next one, which the page shows only when its time comes.
create or replace function public.housie_view(p_room text, p_me int, p_ver int) returns json language plpgsql stable security definer set search_path to '' as $$
declare r record; cnt int; s record;
begin
  select * into r from public.housie_rooms where room = p_room;
  if not found then raise exception 'No such room' using errcode = 'P0001'; end if;
  select * into s from public.housie_seats where room = p_room and seat = p_me;
  cnt := public.housie_count(r.status, r.start_at, r.call_ms);
  return json_build_object('room', r.room, 'v', r.ver, 'now', floor(extract(epoch from now()) * 1000)::bigint,
    'status', r.status, 'game', r.game, 'start', floor(extract(epoch from r.start_at) * 1000)::bigint, 'ms', r.call_ms, 'count', cnt,
    'calls', case when r.status = 'lobby' or r.seq is null then '{}'::int[] else r.seq[1:least(90, cnt + 1)] end,
    'house', r.house is not null, 'host', r.host,
    'pickles', coalesce(r.pickles, '{}'::text[]), 'playing', case when r.house is null then '{}'::text[] else coalesce(r.hplay, '{}'::text[]) end,
    'me', case when s.seat is null then null else json_build_object('seat', s.seat, 'nick', s.nick,
      'ticket', case when s.tgame = r.game and r.game > 0 then s.ticket end) end,
    'n', (select count(*) from public.housie_seats where room = p_room),
    'players', case when p_ver is distinct from r.ver then (select coalesce(json_agg(json_build_object('seat', seat, 'nick', nick,
      'here', seen_at > now() - interval '30 seconds') order by seat), '[]'::json) from public.housie_seats where room = p_room) end,
    'prizes', (select coalesce(json_agg(json_build_object('prize', prize, 'who', who, 'seat', seat, 'house', house, 'call', call) order by call, won_at), '[]'::json)
      from public.housie_prizes where room = p_room and game = r.game));
end $$;

create or replace function public.housie_room_create(p_token text, p_nick text) returns json language plpgsql volatile security definer set search_path to '' as $$
declare h text := public.pp_ip_hash(); abc text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; code text; tries int := 0; nk text := public.housie_nick(p_nick);
begin
  if length(coalesce(p_token, '')) < 16 then raise exception 'Bad request' using errcode = '22023'; end if;
  if h is not null and (select count(*) from public.housie_rooms where ip_hash = h and created_at > now() - interval '1 day') >= 40 then
    raise exception 'Too many rooms from here today' using errcode = 'P0001';
  end if;
  if (select count(*) from public.housie_rooms where created_at > now() - interval '1 hour') >= 400 then
    raise exception 'Lots of rooms right now. Try again in a few minutes' using errcode = 'P0001';
  end if;
  delete from public.housie_rooms where updated_at < now() - interval '12 hours';
  loop
    code := ''; for i in 1..4 loop code := code || substr(abc, 1 + floor(random() * length(abc))::int, 1); end loop;
    exit when not exists (select 1 from public.housie_rooms where room = code);
    tries := tries + 1; if tries > 20 then raise exception 'Try again' using errcode = 'P0001'; end if;
  end loop;
  insert into public.housie_rooms (room, ip_hash) values (code, h);
  insert into public.housie_seats (room, seat, token_hash, nick) values (code, 1, public.housie_hash(p_token), case when nk = '' then 'Pickle 1' else nk end);
  return public.housie_view(code, 1, -1);
end $$;

-- Join with a link or code. Rejoining with the same token gives your seat back (and a new nickname if you sent one).
-- Join during a game and you get a ticket for it straight away.
create or replace function public.housie_room_join(p_room text, p_token text, p_nick text) returns json language plpgsql volatile security definer set search_path to '' as $$
declare code text := upper(btrim(coalesce(p_room, ''))); r record; me int; n int; nk text := public.housie_nick(p_nick); base text;
begin
  if length(coalesce(p_token, '')) < 16 then raise exception 'Bad request' using errcode = '22023'; end if;
  select * into r from public.housie_rooms where room = code for update;
  if not found then raise exception 'No such room' using errcode = 'P0001'; end if;
  me := public.housie_seat_of(code, p_token);
  if me is null then
    select count(*) into n from public.housie_seats where room = code;
    if n >= 50 then
      -- free seats of players gone for 10 minutes or more, then try again
      delete from public.housie_seats where room = code and seen_at < now() - interval '10 minutes' and seat <> r.host;
      select count(*) into n from public.housie_seats where room = code;
      if n >= 50 then raise exception 'Room is full (50 players)' using errcode = 'P0001'; end if;
    end if;
    select min(x) into me from generate_series(1, 50) x where x not in (select seat from public.housie_seats where room = code);
    base := case when nk = '' then 'Pickle ' || me else nk end; nk := base; n := 1;
    while exists (select 1 from public.housie_seats where room = code and lower(nick) = lower(nk)) loop n := n + 1; nk := left(base, 13) || ' ' || n; end loop;
    insert into public.housie_seats (room, seat, token_hash, nick, ticket, tgame)
      values (code, me, public.housie_hash(p_token), nk, case when r.status = 'live' then public.housie_ticket() end, case when r.status = 'live' then r.game else 0 end);
  else
    if nk <> '' and not exists (select 1 from public.housie_seats where room = code and seat <> me and lower(nick) = lower(nk)) then
      update public.housie_seats set nick = nk where room = code and seat = me;
    end if;
    update public.housie_seats set seen_at = now(),
      ticket = case when r.status = 'live' and tgame <> r.game then public.housie_ticket() else ticket end,
      tgame = case when r.status = 'live' then r.game else tgame end
      where room = code and seat = me;
  end if;
  update public.housie_rooms set ver = ver + 1, updated_at = now() where room = code;
  return public.housie_view(code, me, -1);
end $$;

-- Poll. About every 2 seconds per player while a game runs.
create or replace function public.housie_room_state(p_room text, p_token text, p_ver int) returns json language plpgsql volatile security definer set search_path to '' as $$
declare code text := upper(btrim(coalesce(p_room, ''))); me int := public.housie_seat_of(code, p_token);
begin
  if me is null then
    if not exists (select 1 from public.housie_rooms where room = code) then raise exception 'No such room' using errcode = 'P0001'; end if;
    raise exception 'Not in this room' using errcode = 'P0001';
  end if;
  perform public.housie_settle(code);
  update public.housie_seats set seen_at = now() where room = code and seat = me and seen_at < now() - interval '15 seconds';
  return public.housie_view(code, me, p_ver);
end $$;

-- Host starts a game (or the next one). If the host has been away 90 seconds, any player can start.
-- p_ms: seconds between calls, 3 to 6 (default 4).
create or replace function public.housie_room_start(p_room text, p_token text, p_ms int) returns json language plpgsql volatile security definer set search_path to '' as $$
declare code text := upper(btrim(coalesce(p_room, ''))); me int := public.housie_seat_of(code, p_token); r record; hseen timestamptz;
  ms int := case when p_ms in (3000, 4000, 5000, 6000) then p_ms else 4000 end; sq int[]; hs jsonb := null; real_n int; play text[];
  names text[] := array['Dilly', 'Gerry', 'Bea', 'Dylan', 'Ravi', 'Hallie', 'Vince', 'Pip']; nm text; tk int[]; pz text; d int; cur jsonb;
begin
  if me is null then raise exception 'Not in this room' using errcode = 'P0001'; end if;
  perform public.housie_settle(code);
  select * into r from public.housie_rooms where room = code for update;
  select seen_at into hseen from public.housie_seats where room = code and seat = r.host;
  if me <> r.host then
    if hseen is not null and hseen > now() - interval '90 seconds' then raise exception 'Only the host can start' using errcode = 'P0001'; end if;
    update public.housie_rooms set host = me where room = code; r.host := me;
  end if;
  if r.status = 'live' then raise exception 'A game is already on' using errcode = 'P0001'; end if;
  update public.housie_seats set seen_at = now() where room = code and seat = me;
  delete from public.housie_seats where room = code and seen_at < now() - interval '10 minutes' and seat <> r.host;
  select array_agg(x order by random()) into sq from generate_series(1, 90) x;
  select count(*) into real_n from public.housie_seats where room = code and seen_at > now() - interval '2 minutes';
  -- the house pickles the host invited play; playing alone with none invited, all 8 join in
  play := case when cardinality(r.pickles) > 0 then r.pickles when real_n < 2 then names else '{}'::text[] end;
  if cardinality(play) > 0 then
    hs := '{}'::jsonb;
    foreach nm in array (select array_agg(x order by random()) from unnest(play) x) loop
      tk := public.housie_ticket();
      foreach pz in array array['five', 'top', 'mid', 'bot', 'full'] loop
        d := public.housie_done_at(tk, sq, pz) + 2; cur := hs->pz;
        if d <= 90 and (cur is null or d < (cur->>'call')::int) then hs := hs || jsonb_build_object(pz, jsonb_build_object('call', d, 'who', nm)); end if;
      end loop;
    end loop;
  end if;
  update public.housie_rooms set game = game + 1, status = 'live', seq = sq, start_at = now() + interval '6 seconds', call_ms = ms, house = hs, hplay = play,
    ver = ver + 1, updated_at = now() where room = code;
  update public.housie_seats set ticket = public.housie_ticket(), tgame = r.game + 1 where room = code;
  return public.housie_view(code, me, -1);
end $$;

-- Host invites house pickles (any of the 8 Pickle TV pickles) for the next game. Not while a game is on.
create or replace function public.housie_room_pickles(p_room text, p_token text, p_names text[]) returns json language plpgsql volatile security definer set search_path to '' as $$
declare code text := upper(btrim(coalesce(p_room, ''))); me int := public.housie_seat_of(code, p_token); r record;
  names text[] := array['Dilly', 'Gerry', 'Bea', 'Dylan', 'Ravi', 'Hallie', 'Vince', 'Pip'];
begin
  if me is null then raise exception 'Not in this room' using errcode = 'P0001'; end if;
  perform public.housie_settle(code);
  select * into r from public.housie_rooms where room = code for update;
  if me <> r.host then raise exception 'Only the host can invite house pickles' using errcode = 'P0001'; end if;
  if r.status = 'live' then raise exception 'Invite house pickles between games' using errcode = 'P0001'; end if;
  update public.housie_rooms set pickles = array(select x from unnest(names) with ordinality u(x, i) where x = any(coalesce(p_names, '{}'::text[])) order by i),
    ver = ver + 1, updated_at = now() where room = code;
  update public.housie_seats set seen_at = now() where room = code and seat = me;
  return public.housie_view(code, me, -1);
end $$;

-- Claim a prize. Checked against the server's calls and your ticket. First valid claim wins.
create or replace function public.housie_room_claim(p_room text, p_token text, p_prize text) returns json language plpgsql volatile security definer set search_path to '' as $$
declare code text := upper(btrim(coalesce(p_room, ''))); me int := public.housie_seat_of(code, p_token); r record; s record; cnt int; d int; n int; res text; w record;
begin
  if me is null then raise exception 'Not in this room' using errcode = 'P0001'; end if;
  if p_prize not in ('five', 'top', 'mid', 'bot', 'full') then raise exception 'Bad request' using errcode = '22023'; end if;
  perform public.housie_settle(code);
  select * into r from public.housie_rooms where room = code for update;
  select * into s from public.housie_seats where room = code and seat = me;
  cnt := public.housie_count(r.status, r.start_at, r.call_ms);
  select * into w from public.housie_prizes where room = code and game = r.game and prize = p_prize;
  if r.status <> 'live' then res := 'over';
  elsif w.prize is not null then res := 'taken';
  elsif s.tgame <> r.game or s.ticket is null then res := 'noticket';
  else
    d := public.housie_done_at(s.ticket, r.seq, p_prize);
    if d is null or d > cnt then res := 'notyet';
    else
      insert into public.housie_prizes (room, game, prize, seat, who, house, call) values (code, r.game, p_prize, me, s.nick, false, cnt) on conflict do nothing;
      get diagnostics n = row_count;
      res := case when n > 0 then 'won' else 'taken' end;
      if n > 0 then update public.housie_rooms set ver = ver + 1, updated_at = now() where room = code; perform public.housie_settle(code); end if;
    end if;
  end if;
  update public.housie_seats set seen_at = now() where room = code and seat = me;
  return json_build_object('result', res, 'view', public.housie_view(code, me, -1));
end $$;

-- Leave a room. The host's seat passes to the next player; an empty room is deleted.
create or replace function public.housie_room_leave(p_room text, p_token text) returns json language plpgsql volatile security definer set search_path to '' as $$
declare code text := upper(btrim(coalesce(p_room, ''))); me int := public.housie_seat_of(code, p_token); nxt int;
begin
  if me is null then return json_build_object('ok', true); end if;
  delete from public.housie_seats where room = code and seat = me;
  select min(seat) into nxt from public.housie_seats where room = code;
  if nxt is null then delete from public.housie_rooms where room = code;
  else update public.housie_rooms set host = case when host = me then nxt else host end, ver = ver + 1, updated_at = now() where room = code; end if;
  return json_build_object('ok', true);
end $$;

revoke all on function public.housie_hash(text), public.housie_ticket(), public.housie_need(int[], text), public.housie_done_at(int[], int[], text),
  public.housie_count(text, timestamptz, int), public.housie_seat_of(text, text), public.housie_nick(text), public.housie_settle(text),
  public.housie_view(text, int, int), public.housie_room_create(text, text), public.housie_room_join(text, text, text),
  public.housie_room_state(text, text, int), public.housie_room_start(text, text, int), public.housie_room_claim(text, text, text),
  public.housie_room_leave(text, text), public.housie_room_pickles(text, text, text[]) from public, anon, authenticated;
grant execute on function public.housie_room_create(text, text), public.housie_room_join(text, text, text), public.housie_room_state(text, text, int),
  public.housie_room_start(text, text, int), public.housie_room_claim(text, text, text), public.housie_room_leave(text, text),
  public.housie_room_pickles(text, text, text[]) to anon, authenticated;
