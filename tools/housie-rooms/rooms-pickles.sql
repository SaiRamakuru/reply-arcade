-- Pickle Housie rooms: the host can invite house pickles (the 8 Pickle TV pickles) into a game with friends.
-- Adds two columns to housie_rooms, a new function housie_room_pickles, and updates housie_view and housie_room_start.
alter table public.housie_rooms add column if not exists pickles text[];
alter table public.housie_rooms add column if not exists hplay text[];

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

revoke all on function public.housie_room_pickles(text, text, text[]) from public, anon, authenticated;
grant execute on function public.housie_room_pickles(text, text, text[]) to anon, authenticated;
