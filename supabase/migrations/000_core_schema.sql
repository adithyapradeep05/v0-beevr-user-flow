-- Core Beevr schema used by the app routes.
-- This migration intentionally creates the foundational tables before the
-- existing chat/RAG migrations that reference profiles, workspaces, and docs.

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  first_name text,
  last_name text,
  avatar_url text,
  current_workspace_id uuid,
  org_id uuid,
  onboarding_completed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS workspaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles
  ADD CONSTRAINT profiles_current_workspace_id_fkey
  FOREIGN KEY (current_workspace_id) REFERENCES workspaces(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS workspace_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member', 'contributor', 'viewer')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, user_id)
);

CREATE TABLE IF NOT EXISTS team_spaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  visibility text NOT NULL DEFAULT 'workspace' CHECK (visibility IN ('private', 'invite_only', 'workspace', 'org', 'custom')),
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS space_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  space_id uuid NOT NULL REFERENCES team_spaces(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'lead', 'member', 'viewer')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (space_id, user_id)
);

CREATE TABLE IF NOT EXISTS docs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  team_space_id uuid REFERENCES team_spaces(id) ON DELETE SET NULL,
  user_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  owner_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  collection_id uuid,
  title text,
  name text,
  content text,
  file_type text,
  type text,
  size bigint,
  storage_path text,
  metadata jsonb NOT NULL DEFAULT '{}',
  tags text[] NOT NULL DEFAULT '{}',
  visibility text NOT NULL DEFAULT 'workspace',
  status text NOT NULL DEFAULT 'pending',
  embeddings vector(1536),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  team_space_id uuid REFERENCES team_spaces(id) ON DELETE SET NULL,
  name text NOT NULL,
  description text,
  visibility text NOT NULL DEFAULT 'workspace',
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE docs
  ADD CONSTRAINT docs_collection_id_fkey
  FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS collection_docs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  doc_id uuid NOT NULL REFERENCES docs(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (collection_id, doc_id)
);

CREATE TABLE IF NOT EXISTS tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, name)
);

CREATE TABLE IF NOT EXISTS doc_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doc_id uuid NOT NULL REFERENCES docs(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (doc_id, tag_id)
);

CREATE TABLE IF NOT EXISTS doc_chunks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doc_id uuid NOT NULL REFERENCES docs(id) ON DELETE CASCADE,
  content text NOT NULL,
  position integer NOT NULL DEFAULT 0,
  length integer,
  embedding vector(1536),
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  type text NOT NULL,
  credentials jsonb NOT NULL DEFAULT '{}',
  metadata jsonb NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'error', 'disconnected')),
  last_sync_at timestamptz,
  sync_errors integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, workspace_id, type)
);

CREATE TABLE IF NOT EXISTS agents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  team_space_id uuid REFERENCES team_spaces(id) ON DELETE SET NULL,
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  name text NOT NULL,
  description text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'failed')),
  risk_level text NOT NULL DEFAULT 'green',
  config jsonb NOT NULL DEFAULT '{}',
  template_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT agents_created_by_fkey FOREIGN KEY (created_by) REFERENCES profiles(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS workflow_nodes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id uuid NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  type text NOT NULL,
  label text,
  name text,
  description text,
  config jsonb NOT NULL DEFAULT '{}',
  position integer NOT NULL DEFAULT 0,
  risk_level text NOT NULL DEFAULT 'green',
  requires_approval boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS workflow_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id uuid NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
  triggered_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'running',
  input jsonb NOT NULL DEFAULT '{}',
  context jsonb NOT NULL DEFAULT '{}',
  logs jsonb NOT NULL DEFAULT '[]',
  result jsonb NOT NULL DEFAULT '{}',
  error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

CREATE TABLE IF NOT EXISTS approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  agent_id uuid REFERENCES agents(id) ON DELETE SET NULL,
  requested_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  reviewed_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  action_type text NOT NULL,
  action_details jsonb NOT NULL DEFAULT '{}',
  context jsonb NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  risk_level text NOT NULL DEFAULT 'medium',
  estimated_impact text,
  affected_resources text[] NOT NULL DEFAULT '{}',
  response_comment text,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT approvals_agent_id_fkey FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE SET NULL,
  CONSTRAINT approvals_requested_by_fkey FOREIGN KEY (requested_by) REFERENCES profiles(id) ON DELETE SET NULL,
  CONSTRAINT approvals_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES profiles(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS api_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name text NOT NULL,
  key text NOT NULL UNIQUE,
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_used_at timestamptz
);

CREATE TABLE IF NOT EXISTS activity_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  action text NOT NULL,
  target_type text,
  target_id uuid,
  metadata jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  action text NOT NULL,
  target_type text,
  target_id uuid,
  agent_id uuid REFERENCES agents(id) ON DELETE SET NULL,
  source_data jsonb NOT NULL DEFAULT '[]',
  ip_address text,
  result text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_workspace_members_user ON workspace_members(user_id);
CREATE INDEX IF NOT EXISTS idx_workspace_members_workspace ON workspace_members(workspace_id);
CREATE INDEX IF NOT EXISTS idx_docs_workspace ON docs(workspace_id);
CREATE INDEX IF NOT EXISTS idx_docs_status ON docs(status);
CREATE INDEX IF NOT EXISTS idx_doc_chunks_doc ON doc_chunks(doc_id);
CREATE INDEX IF NOT EXISTS idx_sources_workspace ON sources(workspace_id);
CREATE INDEX IF NOT EXISTS idx_agents_workspace ON agents(workspace_id);
CREATE INDEX IF NOT EXISTS idx_workflow_nodes_agent ON workflow_nodes(agent_id, position);
CREATE INDEX IF NOT EXISTS idx_workflow_runs_agent ON workflow_runs(agent_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_approvals_workspace ON approvals(workspace_id, status);
CREATE INDEX IF NOT EXISTS idx_activity_workspace ON activity_events(workspace_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_workspace ON audit_logs(workspace_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_docs_embeddings ON docs USING ivfflat (embeddings vector_cosine_ops) WITH (lists = 100);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE space_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE docs ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_docs ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE doc_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE doc_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflow_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflow_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION is_workspace_member(workspace uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM workspace_members wm
    WHERE wm.workspace_id = workspace
      AND wm.user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION is_workspace_admin(workspace uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM workspace_members wm
    WHERE wm.workspace_id = workspace
      AND wm.user_id = auth.uid()
      AND wm.role IN ('owner', 'admin')
  );
$$;

CREATE POLICY "Users can read own profile" ON profiles
  FOR SELECT USING (id = auth.uid());
CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (id = auth.uid());
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE POLICY "Members can read workspaces" ON workspaces
  FOR SELECT USING (is_workspace_member(id) OR owner_id = auth.uid());
CREATE POLICY "Users can create owned workspaces" ON workspaces
  FOR INSERT WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Admins can update workspaces" ON workspaces
  FOR UPDATE USING (is_workspace_admin(id) OR owner_id = auth.uid());

CREATE POLICY "Members can read memberships" ON workspace_members
  FOR SELECT USING (is_workspace_member(workspace_id) OR user_id = auth.uid());
CREATE POLICY "Users can create own owner membership" ON workspace_members
  FOR INSERT WITH CHECK (user_id = auth.uid() OR is_workspace_admin(workspace_id));
CREATE POLICY "Admins can update memberships" ON workspace_members
  FOR UPDATE USING (is_workspace_admin(workspace_id));
CREATE POLICY "Admins can delete memberships" ON workspace_members
  FOR DELETE USING (is_workspace_admin(workspace_id));

CREATE POLICY "Members can read team spaces" ON team_spaces
  FOR SELECT USING (is_workspace_member(workspace_id));
CREATE POLICY "Admins can write team spaces" ON team_spaces
  FOR ALL USING (is_workspace_admin(workspace_id)) WITH CHECK (is_workspace_admin(workspace_id));

CREATE POLICY "Members can read space members" ON space_members
  FOR SELECT USING (EXISTS (SELECT 1 FROM team_spaces ts WHERE ts.id = space_id AND is_workspace_member(ts.workspace_id)));
CREATE POLICY "Admins can write space members" ON space_members
  FOR ALL USING (EXISTS (SELECT 1 FROM team_spaces ts WHERE ts.id = space_id AND is_workspace_admin(ts.workspace_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM team_spaces ts WHERE ts.id = space_id AND is_workspace_admin(ts.workspace_id)));

CREATE POLICY "Members can read docs" ON docs
  FOR SELECT USING (is_workspace_member(workspace_id));
CREATE POLICY "Members can create docs" ON docs
  FOR INSERT WITH CHECK (is_workspace_member(workspace_id));
CREATE POLICY "Members can update docs" ON docs
  FOR UPDATE USING (is_workspace_member(workspace_id));
CREATE POLICY "Admins or owners can delete docs" ON docs
  FOR DELETE USING (is_workspace_admin(workspace_id) OR user_id = auth.uid() OR owner_id = auth.uid());

CREATE POLICY "Members can read collections" ON collections
  FOR SELECT USING (is_workspace_member(workspace_id));
CREATE POLICY "Members can write collections" ON collections
  FOR ALL USING (is_workspace_member(workspace_id)) WITH CHECK (is_workspace_member(workspace_id));

CREATE POLICY "Members can read collection docs" ON collection_docs
  FOR SELECT USING (EXISTS (SELECT 1 FROM collections c WHERE c.id = collection_id AND is_workspace_member(c.workspace_id)));
CREATE POLICY "Members can write collection docs" ON collection_docs
  FOR ALL USING (EXISTS (SELECT 1 FROM collections c WHERE c.id = collection_id AND is_workspace_member(c.workspace_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM collections c WHERE c.id = collection_id AND is_workspace_member(c.workspace_id)));

CREATE POLICY "Members can read tags" ON tags
  FOR SELECT USING (is_workspace_member(workspace_id));
CREATE POLICY "Members can write tags" ON tags
  FOR ALL USING (is_workspace_member(workspace_id)) WITH CHECK (is_workspace_member(workspace_id));

CREATE POLICY "Members can read doc tags" ON doc_tags
  FOR SELECT USING (EXISTS (SELECT 1 FROM docs d WHERE d.id = doc_id AND is_workspace_member(d.workspace_id)));
CREATE POLICY "Members can write doc tags" ON doc_tags
  FOR ALL USING (EXISTS (SELECT 1 FROM docs d WHERE d.id = doc_id AND is_workspace_member(d.workspace_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM docs d WHERE d.id = doc_id AND is_workspace_member(d.workspace_id)));

CREATE POLICY "Members can read chunks" ON doc_chunks
  FOR SELECT USING (EXISTS (SELECT 1 FROM docs d WHERE d.id = doc_id AND is_workspace_member(d.workspace_id)));
CREATE POLICY "Members can write chunks" ON doc_chunks
  FOR ALL USING (EXISTS (SELECT 1 FROM docs d WHERE d.id = doc_id AND is_workspace_member(d.workspace_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM docs d WHERE d.id = doc_id AND is_workspace_member(d.workspace_id)));

CREATE POLICY "Members can read sources" ON sources
  FOR SELECT USING (is_workspace_member(workspace_id));
CREATE POLICY "Members can manage own sources" ON sources
  FOR ALL USING (is_workspace_member(workspace_id) AND user_id = auth.uid())
  WITH CHECK (is_workspace_member(workspace_id) AND user_id = auth.uid());

CREATE POLICY "Members can read agents" ON agents
  FOR SELECT USING (is_workspace_member(workspace_id));
CREATE POLICY "Members can create agents" ON agents
  FOR INSERT WITH CHECK (is_workspace_member(workspace_id));
CREATE POLICY "Members can update agents" ON agents
  FOR UPDATE USING (is_workspace_member(workspace_id));
CREATE POLICY "Admins or creators can delete agents" ON agents
  FOR DELETE USING (is_workspace_admin(workspace_id) OR created_by = auth.uid());

CREATE POLICY "Members can read workflow nodes" ON workflow_nodes
  FOR SELECT USING (EXISTS (SELECT 1 FROM agents a WHERE a.id = agent_id AND is_workspace_member(a.workspace_id)));
CREATE POLICY "Members can write workflow nodes" ON workflow_nodes
  FOR ALL USING (EXISTS (SELECT 1 FROM agents a WHERE a.id = agent_id AND is_workspace_member(a.workspace_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM agents a WHERE a.id = agent_id AND is_workspace_member(a.workspace_id)));

CREATE POLICY "Members can read workflow runs" ON workflow_runs
  FOR SELECT USING (EXISTS (SELECT 1 FROM agents a WHERE a.id = agent_id AND is_workspace_member(a.workspace_id)));
CREATE POLICY "Members can write workflow runs" ON workflow_runs
  FOR ALL USING (EXISTS (SELECT 1 FROM agents a WHERE a.id = agent_id AND is_workspace_member(a.workspace_id)))
  WITH CHECK (EXISTS (SELECT 1 FROM agents a WHERE a.id = agent_id AND is_workspace_member(a.workspace_id)));

CREATE POLICY "Members can read approvals" ON approvals
  FOR SELECT USING (is_workspace_member(workspace_id));
CREATE POLICY "Members can create approvals" ON approvals
  FOR INSERT WITH CHECK (is_workspace_member(workspace_id));
CREATE POLICY "Admins can update approvals" ON approvals
  FOR UPDATE USING (is_workspace_admin(workspace_id) OR requested_by = auth.uid());
CREATE POLICY "Admins can delete approvals" ON approvals
  FOR DELETE USING (is_workspace_admin(workspace_id));

CREATE POLICY "Admins can manage api keys" ON api_keys
  FOR ALL USING (is_workspace_admin(workspace_id)) WITH CHECK (is_workspace_admin(workspace_id));

CREATE POLICY "Members can read activity" ON activity_events
  FOR SELECT USING (is_workspace_member(workspace_id));
CREATE POLICY "Members can create activity" ON activity_events
  FOR INSERT WITH CHECK (is_workspace_member(workspace_id));

CREATE POLICY "Admins can read audit logs" ON audit_logs
  FOR SELECT USING (is_workspace_admin(workspace_id));
CREATE POLICY "Members can create audit logs" ON audit_logs
  FOR INSERT WITH CHECK (is_workspace_member(workspace_id));
