-- The ingest box generated and verified this documentation but could not create
-- the PR because its token initially lacked pull-request write permission. The
-- generated branch was preserved and opened as PR #120, so mark the extension
-- as documented when that PR lands to prevent duplicate regeneration.
insert into extension_doc_status (
  owner,
  repo,
  last_commit_sha,
  last_generated_at,
  last_pr_number,
  last_pr_url,
  status,
  last_error,
  pending_commit_sha,
  documented_commit_sha,
  pr_state,
  reconciled_at,
  updated_at
)
values (
  'AlexSzeto',
  'extra-effects',
  'e2ab8e6d85d28bb1ae896619cb14ec70154f137f',
  '2026-12-20T16:03:23+00:00',
  120,
  'https://github.com/Kikketer/MakecodeGames/pull/120',
  'published',
  null,
  null,
  'e2ab8e6d85d28bb1ae896619cb14ec70154f137f',
  'merged',
  now(),
  now()
)
on conflict (owner, repo) do update set
  last_commit_sha = excluded.last_commit_sha,
  last_generated_at = excluded.last_generated_at,
  last_pr_number = excluded.last_pr_number,
  last_pr_url = excluded.last_pr_url,
  status = excluded.status,
  last_error = null,
  pending_commit_sha = null,
  documented_commit_sha = excluded.documented_commit_sha,
  pr_state = excluded.pr_state,
  reconciled_at = excluded.reconciled_at,
  updated_at = excluded.updated_at;
