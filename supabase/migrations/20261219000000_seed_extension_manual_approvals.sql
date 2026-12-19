-- The initial extension inventory was human-curated. Treat those seeded rows
-- as manual approvals so routine re-evaluation can refresh their quality
-- reports without automatically removing trusted inventory when a model scores
-- one conservatively. Any rows Chris has already explicitly overridden are
-- left untouched.
update extension_candidates
set manual_decision = 'approve',
    updated_at = now()
where validation_report ->> 'seeded' = 'true'
  and manual_decision is null;
