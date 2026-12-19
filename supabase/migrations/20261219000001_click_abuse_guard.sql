create table if not exists public.click_guard_state (
  id boolean primary key default true check (id),
  window_start timestamptz not null default now(),
  window_count integer not null default 0 check (window_count >= 0),
  disabled_until timestamptz,
  disabled_reason text,
  updated_at timestamptz not null default now()
);

insert into public.click_guard_state (id)
values (true)
on conflict (id) do nothing;

create table if not exists public.click_guard_alerts (
  id uuid primary key default gen_random_uuid(),
  triggered_at timestamptz not null default now(),
  window_start timestamptz not null,
  window_count integer not null,
  limit_count integer not null,
  disabled_until timestamptz not null,
  reason text not null,
  notified_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_click_guard_alerts_unnotified
  on public.click_guard_alerts (triggered_at)
  where notified_at is null;

alter table if exists public.click_guard_state enable row level security;
alter table if exists public.click_guard_alerts enable row level security;

revoke all on public.click_guard_state from anon, authenticated;
revoke all on public.click_guard_alerts from anon, authenticated;
grant select, insert, update on public.click_guard_state to service_role;
grant select, insert, update on public.click_guard_alerts to service_role;

create or replace function public.record_game_click_guarded(
  p_game_id uuid,
  p_window_seconds integer default 600,
  p_max_clicks integer default 200,
  p_disable_seconds integer default 21600
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_state public.click_guard_state%rowtype;
  v_now timestamptz := now();
  v_next_count integer;
  v_disabled_until timestamptz;
  v_retry_after integer;
  v_game_exists boolean := false;
begin
  if p_game_id is not null then
    select exists (
      select 1 from public.games where id = p_game_id
    ) into v_game_exists;
  end if;

  p_window_seconds := greatest(60, least(coalesce(p_window_seconds, 600), 86400));
  p_max_clicks := greatest(1, least(coalesce(p_max_clicks, 200), 100000));
  p_disable_seconds := greatest(60, least(coalesce(p_disable_seconds, 21600), 604800));

  insert into public.click_guard_state (id)
  values (true)
  on conflict (id) do nothing;

  select * into v_state
  from public.click_guard_state
  where id = true
  for update;

  if not found then
    raise exception 'click guard state is missing';
  end if;

  if v_state.disabled_until is not null and v_state.disabled_until > v_now then
    v_retry_after := ceil(extract(epoch from (v_state.disabled_until - v_now)))::integer;
    return jsonb_build_object(
      'accepted', false,
      'disabled', true,
      'reason', coalesce(v_state.disabled_reason, 'click_rate_limit_exceeded'),
      'retry_after', v_retry_after
    );
  end if;

  if v_state.window_start + make_interval(secs => p_window_seconds) <= v_now then
    v_state.window_start := v_now;
    v_state.window_count := 0;
  end if;

  v_next_count := v_state.window_count + 1;

  if v_next_count > p_max_clicks then
    v_disabled_until := v_now + make_interval(secs => p_disable_seconds);

    update public.click_guard_state
    set
      window_start = v_state.window_start,
      window_count = v_next_count,
      disabled_until = v_disabled_until,
      disabled_reason = 'click_rate_limit_exceeded',
      updated_at = v_now
    where id = true;

    insert into public.click_guard_alerts (
      triggered_at,
      window_start,
      window_count,
      limit_count,
      disabled_until,
      reason
    ) values (
      v_now,
      v_state.window_start,
      v_next_count,
      p_max_clicks,
      v_disabled_until,
      'click_rate_limit_exceeded'
    );

    return jsonb_build_object(
      'accepted', false,
      'disabled', true,
      'reason', 'click_rate_limit_exceeded',
      'retry_after', p_disable_seconds,
      'window_count', v_next_count,
      'limit_count', p_max_clicks
    );
  end if;

  update public.click_guard_state
  set
    window_start = v_state.window_start,
    window_count = v_next_count,
    disabled_until = null,
    disabled_reason = null,
    updated_at = v_now
  where id = true;

  if not v_game_exists then
    return jsonb_build_object(
      'accepted', false,
      'disabled', false,
      'reason', 'invalid_game',
      'window_count', v_next_count,
      'limit_count', p_max_clicks
    );
  end if;

  insert into public.game_clicks (game_id)
  values (p_game_id);

  return jsonb_build_object(
    'accepted', true,
    'disabled', false,
    'window_count', v_next_count,
    'limit_count', p_max_clicks
  );
end;
$$;

revoke all on function public.record_game_click_guarded(uuid, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.record_game_click_guarded(uuid, integer, integer, integer) to service_role;
