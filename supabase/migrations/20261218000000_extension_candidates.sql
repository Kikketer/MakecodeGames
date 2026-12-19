-- Extension candidate inventory, quality evaluation, author reputation, and
-- discovery crawl state. Candidates are stored separately from documentation
-- generation state so discovery/evaluation can evolve independently.

create table if not exists extension_author_reputation (
  author_login text primary key,
  author_key text not null unique,
  reputation_score numeric(4,2) not null default 5
    check (reputation_score >= 0 and reputation_score <= 10),
  reputation_source text not null default 'discovered'
    check (reputation_source in ('seeded', 'earned', 'manual', 'discovered', 'demoted')),
  curated boolean not null default false,
  evaluated_extension_count integer not null default 0,
  approved_extension_count integer not null default 0,
  rejected_extension_count integer not null default 0,
  average_quality_score numeric(4,2),
  notes text,
  first_seen_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists extension_candidates (
  id uuid not null default gen_random_uuid() primary key,
  owner text not null,
  repo text not null,
  owner_key text not null,
  repo_key text not null,
  status text not null default 'discovered'
    check (status in (
      'discovered',
      'validating',
      'approved',
      'rejected',
      'needs_review',
      'evaluation_failed',
      'excluded'
    )),
  manual_decision text check (manual_decision in ('approve', 'reject', 'exclude')),
  current_commit_sha text,
  validated_commit_sha text,
  validated_at timestamptz,
  validation_report jsonb not null default '{}'::jsonb,
  quality_score numeric(4,2) check (quality_score >= 0 and quality_score <= 10),
  quality_report jsonb not null default '{}'::jsonb,
  quality_evaluated_at timestamptz,
  rejection_reason text,
  github_metadata jsonb not null default '{}'::jsonb,
  last_error text,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint extension_candidates_owner_repo_key_unique unique (owner_key, repo_key)
);

-- One latest quality outcome per evaluated extension. Keeping this small
-- ledger lets author reputation be recomputed when an extension improves or a
-- manual override changes its outcome, instead of permanently accumulating a
-- stale first evaluation.
create table if not exists extension_author_evaluations (
  candidate_id uuid primary key references extension_candidates(id) on delete cascade,
  author_login text not null,
  author_key text not null,
  commit_sha text,
  quality_score numeric(4,2) not null
    check (quality_score >= 0 and quality_score <= 10),
  outcome text not null
    check (outcome in ('approved', 'needs_review', 'rejected')),
  first_evaluated_at timestamptz not null default now(),
  last_evaluated_at timestamptz not null default now()
);

create table if not exists extension_candidate_sources (
  candidate_id uuid not null references extension_candidates(id) on delete cascade,
  source_type text not null
    check (source_type in ('forum_post', 'forum_search', 'github_search', 'manual', 'seed')),
  source_key text not null,
  source_url text,
  forum_topic_id integer,
  forum_post_id integer,
  metadata jsonb not null default '{}'::jsonb,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  primary key (candidate_id, source_type, source_key)
);

-- Separate from ingested_topics: extension discovery scans a broader set of
-- forum topics, and game ingest must remain free to use its own cursor.
create table if not exists extension_discovery_topics (
  forum_topic_id integer primary key,
  last_seen_post_id integer not null default 0,
  last_scanned_at timestamptz not null default now()
);

create index if not exists extension_candidates_status_last_seen_idx
  on extension_candidates (status, last_seen_at desc);
create index if not exists extension_author_evaluations_author_idx
  on extension_author_evaluations (author_key);
create index if not exists extension_candidate_sources_forum_post_idx
  on extension_candidate_sources (forum_topic_id, forum_post_id);

-- Documentation lifecycle reconciliation fields. last_commit_sha remains for
-- compatibility with existing rows, but new code treats pending_commit_sha as
-- the PR-pending extension SHA and documented_commit_sha as the merged SHA.
alter table if exists extension_doc_status
  add column if not exists pending_commit_sha text,
  add column if not exists documented_commit_sha text,
  add column if not exists pr_state text check (pr_state in ('open', 'merged', 'closed_unmerged')),
  add column if not exists reconciled_at timestamptz;

-- Seed the currently curated extension inventory. These are the existing
-- human-selected extensions and become the initial approved inventory.
insert into extension_candidates (
  owner, repo, owner_key, repo_key, status, validation_report
)
values
  ('Sonicblaston62', 'Sprite-Walls', 'sonicblaston62', 'sprite-walls', 'approved', '{"seeded": true}'::jsonb),
  ('The-Code-Zone', 'Raycasting-pxt-extension', 'the-code-zone', 'raycasting-pxt-extension', 'approved', '{"seeded": true}'::jsonb),
  ('jwunderl', 'arcade-tilemap-a-star', 'jwunderl', 'arcade-tilemap-a-star', 'approved', '{"seeded": true}'::jsonb),
  ('felixtsu', 'pxt-lantern', 'felixtsu', 'pxt-lantern', 'approved', '{"seeded": true}'::jsonb),
  ('riknoll', 'arcade-shader', 'riknoll', 'arcade-shader', 'approved', '{"seeded": true}'::jsonb),
  ('UnicycleDumpTruck', 'pxt-image-morph', 'unicycledumptruck', 'pxt-image-morph', 'approved', '{"seeded": true}'::jsonb),
  ('riknoll', 'arcade-camera-offset', 'riknoll', 'arcade-camera-offset', 'approved', '{"seeded": true}'::jsonb),
  ('UnsignedArduino', 'TilemapPath', 'unsignedarduino', 'tilemappath', 'approved', '{"seeded": true}'::jsonb),
  ('riknoll', 'arcade-split-screen', 'riknoll', 'arcade-split-screen', 'approved', '{"seeded": true}'::jsonb),
  ('riknoll', 'arcade-overworld', 'riknoll', 'arcade-overworld', 'approved', '{"seeded": true}'::jsonb),
  ('CrzLe0723', 'RetroFx', 'crzle0723', 'retrofx', 'approved', '{"seeded": true}'::jsonb),
  ('robo-technical-group', 'pxt-arcade-vector-math', 'robo-technical-group', 'pxt-arcade-vector-math', 'approved', '{"seeded": true}'::jsonb)
on conflict (owner_key, repo_key) do nothing;

insert into extension_candidate_sources (candidate_id, source_type, source_key, source_url)
select
  id,
  'seed',
  'initial-inventory',
  'https://github.com/' || owner || '/' || repo
from extension_candidates
where validation_report ->> 'seeded' = 'true'
on conflict do nothing;

-- Seed the authors of the curated inventory with a positive but not perfect
-- reputation. New authors start neutral and must earn reputation through
-- repeated high-quality approved work.
insert into extension_author_reputation (
  author_login, author_key, reputation_score, reputation_source, curated, notes
)
values
  ('Sonicblaston62', 'sonicblaston62', 8.0, 'seeded', true, 'Author of an initially curated extension'),
  ('The-Code-Zone', 'the-code-zone', 8.0, 'seeded', true, 'Author of an initially curated extension'),
  ('jwunderl', 'jwunderl', 8.0, 'seeded', true, 'Author of initially curated extensions'),
  ('felixtsu', 'felixtsu', 8.0, 'seeded', true, 'Author of an initially curated extension'),
  ('riknoll', 'riknoll', 8.5, 'seeded', true, 'Author of multiple initially curated extensions'),
  ('UnicycleDumpTruck', 'unicycledumptruck', 8.0, 'seeded', true, 'Author of an initially curated extension'),
  ('UnsignedArduino', 'unsignedarduino', 8.0, 'seeded', true, 'Author of an initially curated extension'),
  ('CrzLe0723', 'crzle0723', 8.0, 'seeded', true, 'Author of an initially curated extension'),
  ('robo-technical-group', 'robo-technical-group', 8.0, 'seeded', true, 'Author of an initially curated extension')
on conflict (author_login) do nothing;

alter table if exists extension_author_reputation enable row level security;
alter table if exists extension_author_evaluations enable row level security;
alter table if exists extension_candidates enable row level security;
alter table if exists extension_candidate_sources enable row level security;
alter table if exists extension_discovery_topics enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'extension_author_reputation' and policyname = 'extension_author_reputation_select'
  ) then
    create policy extension_author_reputation_select on public.extension_author_reputation
      for select to anon, authenticated using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'extension_author_evaluations' and policyname = 'extension_author_evaluations_select'
  ) then
    create policy extension_author_evaluations_select on public.extension_author_evaluations
      for select to anon, authenticated using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'extension_candidates' and policyname = 'extension_candidates_select'
  ) then
    create policy extension_candidates_select on public.extension_candidates
      for select to anon, authenticated using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'extension_candidate_sources' and policyname = 'extension_candidate_sources_select'
  ) then
    create policy extension_candidate_sources_select on public.extension_candidate_sources
      for select to anon, authenticated using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'extension_discovery_topics' and policyname = 'extension_discovery_topics_select'
  ) then
    create policy extension_discovery_topics_select on public.extension_discovery_topics
      for select to anon, authenticated using (true);
  end if;
end $$;
