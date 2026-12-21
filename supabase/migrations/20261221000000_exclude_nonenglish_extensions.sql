-- Game Option Picker and Yahud expose non-English block text in MakeCode.
-- They are excluded rather than translated because importing the extension
-- would still show the original non-English blocks to users.
update extension_candidates
set status = 'excluded',
    manual_decision = 'exclude',
    rejection_reason = 'user-facing block text is not English',
    updated_at = now()
where (owner_key, repo_key) in (
  ('felixtsu', 'pxt-game-option'),
  ('felixtsu', 'pxt-arcade-yahud')
);

delete from extension_doc_status
where (owner, repo) in (
  ('felixtsu', 'pxt-game-option'),
  ('felixtsu', 'pxt-arcade-yahud')
);
