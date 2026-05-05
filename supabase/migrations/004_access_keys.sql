-- Access Keys for workspace API access (MCP-style)
CREATE TABLE IF NOT EXISTS access_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name text NOT NULL,
  key_hash text NOT NULL UNIQUE,
  key_prefix text NOT NULL,
  tool_type text NOT NULL CHECK (tool_type IN ('opencode', 'claude_code', 'cursor', 'windsurf', 'custom_cli', 'internal_app', 'other')),
  scope text NOT NULL CHECK (scope IN ('whole_workspace', 'specific_team', 'specific_collection', 'sandbox_only')),
  scope_team text,
  scope_collections uuid[],
  permission_level text NOT NULL CHECK (permission_level IN ('read_only', 'build_sandbox', 'create_drafts', 'run_approved', 'admin')),
  safety_level text NOT NULL CHECK (safety_level IN ('strict', 'balanced', 'trusted')) DEFAULT 'balanced',
  expires_at timestamptz,
  is_active boolean DEFAULT true,
  last_used_at timestamptz,
  usage_count integer DEFAULT 0,
  can_read_docs boolean DEFAULT true,
  can_ask_brain boolean DEFAULT true,
  can_build_tools boolean DEFAULT false,
  can_run_agents boolean DEFAULT false,
  can_submit_approvals boolean DEFAULT true,
  block_external_messages boolean DEFAULT true,
  block_delete_data boolean DEFAULT true,
  require_approval_tools boolean DEFAULT true,
  require_approval_agents boolean DEFAULT true,
  log_all_actions boolean DEFAULT true,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT NOW(),
  updated_at timestamptz DEFAULT NOW()
);

-- Access key activity logs
CREATE TABLE IF NOT EXISTS access_key_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  access_key_id uuid NOT NULL REFERENCES access_keys(id) ON DELETE CASCADE,
  action text NOT NULL,
  details jsonb DEFAULT '{}',
  ip_address text,
  user_agent text,
  success boolean DEFAULT true,
  created_at timestamptz DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_access_keys_workspace ON access_keys(workspace_id);
CREATE INDEX IF NOT EXISTS idx_access_keys_tool_type ON access_keys(tool_type);
CREATE INDEX IF NOT EXISTS idx_access_key_logs_key ON access_key_logs(access_key_id);
CREATE INDEX IF NOT EXISTS idx_access_key_logs_created ON access_key_logs(created_at DESC);

-- RLS policies
ALTER TABLE access_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE access_key_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Workspace members can view access keys" ON access_keys
  FOR SELECT USING (
    workspace_id IN (SELECT id FROM workspaces WHERE id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    ))
  );

CREATE POLICY "Workspace admins can manage access keys" ON access_keys
  FOR ALL USING (
    workspace_id IN (SELECT id FROM workspaces WHERE owner_id = auth.uid())
  );

CREATE POLICY "Service role can manage access keys" ON access_keys
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

CREATE POLICY "Workspace members can view access key logs" ON access_key_logs
  FOR SELECT USING (
    access_key_id IN (SELECT id FROM access_keys WHERE workspace_id IN (
      SELECT workspace_id FROM workspace_members WHERE user_id = auth.uid()
    ))
  );

CREATE POLICY "Service role can manage access key logs" ON access_key_logs
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');