-- Durable operational status for long-running extension discovery and
-- documentation batches. The ingest box acknowledges API requests immediately,
-- so these rows are the persisted heartbeat/result record for asynchronous work.

create table if not exists extension_pipeline_runs (
  id uuid not null default gen_random_uuid() primary key,
  pipeline text not null check (pipeline in ('discovery', 'documentation')),
  status text not null default 'running' check (status in ('running', 'completed', 'failed')),
  input jsonb not null default '{}'::jsonb,
  progress jsonb not null default '{}'::jsonb,
  result jsonb not null default '{}'::jsonb,
  error text,
  started_at timestamptz not null default now(),
  heartbeat_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists extension_pipeline_runs_pipeline_started_idx
  on extension_pipeline_runs (pipeline, started_at desc);
create index if not exists extension_pipeline_runs_status_heartbeat_idx
  on extension_pipeline_runs (status, heartbeat_at desc);

alter table if exists extension_pipeline_runs enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'extension_pipeline_runs' and policyname = 'extension_pipeline_runs_select'
  ) then
    create policy extension_pipeline_runs_select on public.extension_pipeline_runs
      for select to anon, authenticated using (true);
  end if;
end $$;
