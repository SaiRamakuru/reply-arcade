-- Book Cricket Premier League: 2-player rooms. The server does every page flip, so nobody can pick their pages.
-- A seat is held by a random token the browser keeps (stored here only as a sha256 hash). Rooms earn no Pickle Points.
-- Tables have RLS on and no policies: the page only talks to the bcpl_room_* functions below.
-- Built so group rooms can follow: seats are rows (max_seats is 2 for now) and the match state is one jsonb document.

create table if not exists public.bcpl_rooms (
  room text primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  max_seats int not null default 2,
  ip_hash text,
  turn_at timestamptz,
  state jsonb not null default '{"phase":"waiting","match":0}'::jsonb
);
create table if not exists public.bcpl_seats (
  room text not null references public.bcpl_rooms(room) on delete cascade,
  seat int not null,
  token_hash text not null,
  team text not null,
  nick text not null default '',
  seen_at timestamptz not null default now(),
  primary key (room, seat)
);
alter table public.bcpl_rooms enable row level security;
alter table public.bcpl_seats enable row level security;
revoke all on public.bcpl_rooms, public.bcpl_seats from anon, authenticated;

create or replace function public.bcpl_team_ok(p_team text) returns boolean language sql immutable set search_path to '' as $$
  select p_team in ('cfk','mld','btj','kro','hbb','dcb','rdc','pmm','lpa','gtt') $$;

create or replace function public.bcpl_hash(p_token text) returns text language sql immutable set search_path to '' as $$
  select encode(extensions.digest(coalesce(p_token, '') || ':bcpl', 'sha256'), 'hex') $$;

-- A fresh innings. tgt is null for the side batting first.
create or replace function public.bcpl_inn(p_bat int, p_so boolean, p_tgt int) returns jsonb language sql immutable set search_path to '' as $$
  select jsonb_build_object('bat', p_bat, 'so', p_so, 'B', case when p_so then 6 else 12 end, 'W', case when p_so then 2 else 3 end,
    'tgt', p_tgt, 'pages', '[]'::jsonb, 'auto', '[]'::jsonb, 'runs', 0, 'wk', 0, 'legal', 0, 'fh', false) $$;

-- One flip. Left page is even, so its last digit is 0, 2, 4, 6 or 8.
-- 0 out (a dot on a free hit), 2/4/6 runs, 8 a no-ball: 1 run, the ball doesn't count, and the next ball is a free hit.
create or replace function public.bcpl_apply(s jsonb, p_page int, p_auto boolean) returns jsonb language plpgsql immutable set search_path to '' as $$
declare
  i int := jsonb_array_length(s->'inns') - 1; inn jsonb := s->'inns'->i; d int := p_page % 10;
  runs int := (inn->>'runs')::int; wk int := (inn->>'wk')::int; legal int := (inn->>'legal')::int; fh boolean := (inn->>'fh')::boolean;
  bb int := (inn->>'B')::int; ww int := (inn->>'W')::int; tgt int := (inn->>'tgt')::int; bat int := (inn->>'bat')::int;
  so boolean := (inn->>'so')::boolean; b0 int := 0; b1 int := 0; x jsonb; pg jsonb;
begin
  if d = 8 then runs := runs + 1; fh := true;
  elsif d = 0 then legal := legal + 1; if fh then fh := false; else wk := wk + 1; end if;
  else runs := runs + d; legal := legal + 1; fh := false; end if;
  inn := inn || jsonb_build_object('runs', runs, 'wk', wk, 'legal', legal, 'fh', fh,
    'pages', (inn->'pages') || to_jsonb(p_page), 'auto', (inn->'auto') || to_jsonb(p_auto));
  s := jsonb_set(s, array['inns', i::text], inn);
  if not (wk >= ww or legal >= bb or (tgt is not null and runs >= tgt)) then return s; end if;
  if tgt is null then   -- first innings of the pair is over: the other side chases
    return jsonb_set(s, '{inns}', (s->'inns') || public.bcpl_inn(1 - bat, so, runs + 1)) || jsonb_build_object('turn', 1 - bat);
  end if;
  if runs >= tgt then return s || jsonb_build_object('phase', 'done', 'winner', bat, 'how', case when so then 'super' else 'chase' end, 'turn', null); end if;
  if runs < tgt - 1 then return s || jsonb_build_object('phase', 'done', 'winner', 1 - bat, 'how', case when so then 'super' else 'defend' end, 'turn', null); end if;
  if not so then        -- a tie: super over, and the side that chased bats first
    return jsonb_set(s, '{inns}', (s->'inns') || public.bcpl_inn(bat, true, null)) || jsonb_build_object('turn', bat);
  end if;
  -- super over tied too: more fours and sixes across the match wins, else it's shared
  for x in select * from jsonb_array_elements(s->'inns') loop
    for pg in select * from jsonb_array_elements(x->'pages') loop
      if (pg::int % 10) in (4, 6) then if (x->>'bat')::int = 0 then b0 := b0 + 1; else b1 := b1 + 1; end if; end if;
    end loop;
  end loop;
  return s || jsonb_build_object('phase', 'done', 'winner', case when b0 > b1 then 0 when b1 > b0 then 1 else null end, 'how', 'boundaries', 'turn', null);
end $$;

-- Start match n: a server toss for the first match, then the sides swap who bats first.
create or replace function public.bcpl_start(s jsonb) returns jsonb language plpgsql volatile set search_path to '' as $$
declare n int := coalesce((s->>'match')::int, 0) + 1; first int;
begin
  first := case when n = 1 then floor(random() * 2)::int else 1 - coalesce((s->>'first')::int, 0) end;
  return jsonb_build_object('phase', 'play', 'match', n, 'first', first, 'turn', first, 'inns', jsonb_build_array(public.bcpl_inn(first, false, null)),
    'wins', coalesce(s->'wins', '[0,0]'::jsonb));
end $$;

create or replace function public.bcpl_seat_of(p_room text, p_token text) returns int language sql stable security definer set search_path to '' as $$
  select seat from public.bcpl_seats where room = upper(btrim(p_room)) and token_hash = public.bcpl_hash(p_token) $$;

-- What a player sees. Also lets the computer take a turn: 30 seconds with no flip, then every 3 seconds once that player has left.
create or replace function public.bcpl_room_view(p_room text, p_me int) returns json language plpgsql volatile security definer set search_path to '' as $$
declare r record; t int; seen timestamptz; lastauto boolean; wait interval; guard int := 0;
begin
  select * into r from public.bcpl_rooms where room = p_room for update;
  if not found then raise exception 'No such room' using errcode = 'P0001'; end if;
  if p_me is not null then update public.bcpl_seats set seen_at = now() where room = p_room and seat = p_me; end if;
  while r.state->>'phase' = 'play' and guard < 40 loop
    t := (r.state->>'turn')::int;
    select seen_at into seen from public.bcpl_seats where room = p_room and seat = t;
    lastauto := coalesce((r.state->'inns'->(jsonb_array_length(r.state->'inns') - 1)->'auto'->-1)::text::boolean, false);
    wait := case when seen < now() - interval '12 seconds' and lastauto then interval '3 seconds' else interval '30 seconds' end;
    exit when r.turn_at + wait > now();
    r.state := public.bcpl_apply(r.state, 2 * (1 + floor(random() * 99))::int, true);
    r.turn_at := r.turn_at + wait;
    if r.turn_at < now() - interval '3 seconds' then r.turn_at := now() - interval '3 seconds'; end if;
    guard := guard + 1;
  end loop;
  if guard > 0 then
    if r.state->>'phase' = 'done' and r.state->>'winner' is not null then
      r.state := jsonb_set(r.state, array['wins', r.state->>'winner'], to_jsonb(coalesce((r.state->'wins'->>((r.state->>'winner')::int))::int, 0) + 1));
    end if;
    update public.bcpl_rooms set state = r.state, turn_at = r.turn_at, updated_at = now() where room = p_room;
  end if;
  return json_build_object('room', r.room, 'me', p_me, 'state', r.state, 'max_seats', r.max_seats,
    'wait_left', case when r.state->>'phase' = 'play' then greatest(0, ceil(extract(epoch from (r.turn_at + interval '30 seconds' - now()))))::int end,
    'seats', (select coalesce(json_agg(json_build_object('seat', seat, 'team', team, 'nick', nick,
      'here', seen_at > now() - interval '12 seconds') order by seat), '[]'::json) from public.bcpl_seats where room = p_room));
end $$;

create or replace function public.bcpl_room_create(p_token text, p_team text, p_nick text) returns json language plpgsql volatile security definer set search_path to '' as $$
declare h text := public.pp_ip_hash(); abc text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; code text; tries int := 0;
begin
  if length(coalesce(p_token, '')) < 16 or not public.bcpl_team_ok(p_team) then raise exception 'Bad request' using errcode = '22023'; end if;
  if h is not null and (select count(*) from public.bcpl_rooms where ip_hash = h and created_at > now() - interval '1 day') >= 60 then
    raise exception 'Too many rooms from here today' using errcode = 'P0001';
  end if;
  delete from public.bcpl_rooms where updated_at < now() - interval '2 days';
  loop
    code := ''; for i in 1..4 loop code := code || substr(abc, 1 + floor(random() * length(abc))::int, 1); end loop;
    exit when not exists (select 1 from public.bcpl_rooms where room = code);
    tries := tries + 1; if tries > 20 then raise exception 'Try again' using errcode = 'P0001'; end if;
  end loop;
  insert into public.bcpl_rooms (room, ip_hash) values (code, h);
  insert into public.bcpl_seats (room, seat, token_hash, team, nick) values (code, 0, public.bcpl_hash(p_token), p_team, left(btrim(coalesce(p_nick, '')), 16));
  return public.bcpl_room_view(code, 0);
end $$;

-- Join with a link or code. Rejoining with the same token gives your seat back. Your team is swapped if it's taken.
create or replace function public.bcpl_room_join(p_room text, p_token text, p_team text, p_nick text) returns json language plpgsql volatile security definer set search_path to '' as $$
declare code text := upper(btrim(coalesce(p_room, ''))); me int; n int; mx int; v_team text := p_team; st jsonb;
begin
  if length(coalesce(p_token, '')) < 16 or not public.bcpl_team_ok(p_team) then raise exception 'Bad request' using errcode = '22023'; end if;
  select max_seats, state into mx, st from public.bcpl_rooms where room = code for update;
  if not found then raise exception 'No such room' using errcode = 'P0001'; end if;
  me := public.bcpl_seat_of(code, p_token);
  if me is not null then return public.bcpl_room_view(code, me); end if;
  select count(*) into n from public.bcpl_seats where room = code;
  if n >= mx then raise exception 'Room is full' using errcode = 'P0001'; end if;
  if exists (select 1 from public.bcpl_seats where room = code and bcpl_seats.team = v_team) then
    select t into v_team from unnest(array['cfk','mld','btj','kro','hbb','dcb','rdc','pmm','lpa','gtt']) t
      where t not in (select s.team from public.bcpl_seats s where s.room = code) order by random() limit 1;
  end if;
  insert into public.bcpl_seats (room, seat, token_hash, team, nick) values (code, n, public.bcpl_hash(p_token), v_team, left(btrim(coalesce(p_nick, '')), 16));
  if n + 1 = mx then
    update public.bcpl_rooms set state = public.bcpl_start(st), turn_at = now(), updated_at = now() where room = code;
  end if;
  return public.bcpl_room_view(code, n);
end $$;

create or replace function public.bcpl_room_get(p_room text, p_token text) returns json language plpgsql volatile security definer set search_path to '' as $$
begin
  return public.bcpl_room_view(upper(btrim(coalesce(p_room, ''))), public.bcpl_seat_of(p_room, p_token));
end $$;

create or replace function public.bcpl_room_flip(p_room text, p_token text) returns json language plpgsql volatile security definer set search_path to '' as $$
declare code text := upper(btrim(coalesce(p_room, ''))); me int := public.bcpl_seat_of(p_room, p_token); st jsonb;
begin
  if me is null then raise exception 'Not in this room' using errcode = 'P0001'; end if;
  perform public.bcpl_room_view(code, me);              -- applies any timed-out turns first
  select state into st from public.bcpl_rooms where room = code for update;
  if st->>'phase' <> 'play' or (st->>'turn')::int <> me then return public.bcpl_room_view(code, me); end if;
  st := public.bcpl_apply(st, 2 * (1 + floor(random() * 99))::int, false);
  if st->>'phase' = 'done' and st->>'winner' is not null then
    st := jsonb_set(st, array['wins', st->>'winner'], to_jsonb(coalesce((st->'wins'->>((st->>'winner')::int))::int, 0) + 1));
  end if;
  update public.bcpl_rooms set state = st, turn_at = now(), updated_at = now() where room = code;
  return public.bcpl_room_view(code, me);
end $$;

-- Either player starts the next match once one is done. The side that batted first now chases.
create or replace function public.bcpl_room_rematch(p_room text, p_token text) returns json language plpgsql volatile security definer set search_path to '' as $$
declare code text := upper(btrim(coalesce(p_room, ''))); me int := public.bcpl_seat_of(p_room, p_token); st jsonb;
begin
  if me is null then raise exception 'Not in this room' using errcode = 'P0001'; end if;
  select state into st from public.bcpl_rooms where room = code for update;
  if st->>'phase' = 'done' then
    update public.bcpl_rooms set state = public.bcpl_start(st), turn_at = now(), updated_at = now() where room = code;
  end if;
  return public.bcpl_room_view(code, me);
end $$;

revoke execute on function public.bcpl_room_view(text, int), public.bcpl_seat_of(text, text), public.bcpl_start(jsonb) from public, anon, authenticated;
grant execute on function public.bcpl_room_create(text, text, text), public.bcpl_room_join(text, text, text, text),
  public.bcpl_room_get(text, text), public.bcpl_room_flip(text, text), public.bcpl_room_rematch(text, text) to anon, authenticated;
