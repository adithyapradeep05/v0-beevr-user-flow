-- Add PRD-specific document scoping for Workspace Access Keys.
ALTER TABLE access_keys
  ADD COLUMN IF NOT EXISTS scope_docs uuid[];

ALTER TABLE access_keys
  DROP CONSTRAINT IF EXISTS access_keys_scope_check;

ALTER TABLE access_keys
  ADD CONSTRAINT access_keys_scope_check
  CHECK (scope IN (
    'whole_workspace',
    'specific_team',
    'specific_collection',
    'specific_docs',
    'sandbox_only'
  ));
