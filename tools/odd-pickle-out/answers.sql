-- Odd Pickle Out: shared answer counts, so rarity is real. Apply ONLY when SK says ship.
-- One row per player per prompt per drop. Players write through op_answer (code + secret checked); anyone reads counts through op_counts.
create table if not exists public.op_answers (
  drop_no int not null,
  prompt text not null check (prompt ~ '^[a-z0-9-]{2,40}$'),
  answer text not null check (answer ~ '^[a-z0-9-]{1,60}$'),
  code text not null,
  at timestamptz not null default now(),
  primary key (drop_no, prompt, code)
);
create index if not exists op_answers_count on public.op_answers (drop_no, prompt, answer);
alter table public.op_answers enable row level security;   -- no policies: only the functions below touch it
revoke all on public.op_answers from anon, authenticated;

create or replace function public.op_counts(p_drop int, p_prompt text)
returns json language sql stable security definer set search_path to '' as $$
  select coalesce(json_object_agg(answer, n), '{}'::json)
  from (select answer, count(*)::int n from public.op_answers where drop_no = p_drop and prompt = p_prompt group by answer) x
$$;

create or replace function public.op_answer(p_code text, p_secret text, p_drop int, p_prompt text, p_answer text)
returns json language plpgsql security definer set search_path to '' as $$
declare h text := public.pp_ip_hash();
begin
  if not public.pp_key_ok(p_code, p_secret) then raise exception 'Unknown player' using errcode = '22023'; end if;
  if p_drop is null or p_drop < 1 or p_drop > public.pd_drop_now()
     or coalesce(p_prompt, '') !~ '^[a-z0-9-]{2,40}$' or coalesce(p_answer, '') !~ '^[a-z0-9-]{1,60}$' then
    raise exception 'Bad answer' using errcode = '22023';
  end if;
  if not exists (select 1 from public.op_answers where drop_no = p_drop and prompt = p_prompt and code = p_code) then
    if h is not null then
      if (select count(*) from public.pp_hits where ip_hash = h and kind = 'odd' and at > now() - interval '1 day') >= 500 then
        raise exception 'Too many from here' using errcode = 'P0001';
      end if;
      insert into public.pp_hits (ip_hash, kind) values (h, 'odd');
    end if;
    insert into public.op_answers (drop_no, prompt, answer, code) values (p_drop, p_prompt, p_answer, p_code) on conflict do nothing;
  end if;
  return public.op_counts(p_drop, p_prompt);
end $$;

revoke all on function public.op_counts(int, text) from public;
revoke all on function public.op_answer(text, text, int, text, text) from public;
grant execute on function public.op_counts(int, text) to anon, authenticated;
grant execute on function public.op_answer(text, text, int, text, text) to anon, authenticated;

-- Daily leaderboard: allow the game with a day score of 0..1000 (two drops of 500).
alter table public.scores drop constraint scores_game_check;
alter table public.scores add constraint scores_game_check check (game = any (array['real-or-fake','fandom-trivia','emoji-movie-night','emoji-movie-night-hindi','emoji-movie-night-telugu','emoji-movie-night-tamil','emoji-movie-night-kannada','higher-or-lower','who-said-it','reel-pickle-telugu','reel-pickle-hindi','reel-pickle-tamil','reel-pickle-kannada','reel-pickle-malayalam','reel-pickle-hollywood','cricket-cards-men','cricket-cards-women','football-cards-men','football-cards-women','basketball-cards-men','basketball-cards-women','gridiron-cards-pro','baseball-cards-hitters','baseball-cards-pitchers','tennis-cards-men','tennis-cards-women','grand-prix-cards-drivers','pickle-jars','odd-pickle-out']));
alter table public.scores drop constraint score_in_range;
alter table public.scores add constraint score_in_range check (((game = 'real-or-fake') and score between 0 and 10) or ((game = 'higher-or-lower') and score between 0 and 10)
  or ((game = any (array['emoji-movie-night','emoji-movie-night-hindi','emoji-movie-night-telugu','emoji-movie-night-tamil','emoji-movie-night-kannada'])) and score between 0 and 38)
  or ((game = 'who-said-it') and score between 0 and 140) or ((game = 'fandom-trivia') and score between 0 and 30) or ((game like 'reel-pickle-%') and score between 0 and 16)
  or ((game like '%-cards-%') and score between 0 and 16) or ((game = 'pickle-jars') and score between 0 and 12) or ((game = 'odd-pickle-out') and score between 0 and 1000));
