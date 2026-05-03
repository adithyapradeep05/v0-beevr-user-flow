-- User connections to external services via Composio
CREATE TABLE IF NOT EXISTS user_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  composio_connection_id text NOT NULL,
  tool_name text NOT NULL,
  account_identifier text,
  status text NOT NULL DEFAULT 'active',
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, composio_connection_id)
);

-- Available tools per connection (cached from Composio)
CREATE TABLE IF NOT EXISTS composio_tools (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id uuid REFERENCES user_connections(id) ON DELETE CASCADE,
  tool_name text NOT NULL,
  tool_schema jsonb NOT NULL,
  description text,
  category text,
  is_enabled boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Tool execution logs
CREATE TABLE IF NOT EXISTS composio_executions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  connection_id uuid REFERENCES user_connections(id) ON DELETE SET NULL,
  tool_name text NOT NULL,
  parameters jsonb DEFAULT '{}',
  result jsonb,
  status text NOT NULL,
  error text,
  duration_ms integer,
  created_at timestamptz DEFAULT now()
);

-- Sessions for Composio OAuth
CREATE TABLE IF NOT EXISTS composio_oauth_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  tool_name text NOT NULL,
  state text NOT NULL,
  redirect_url text,
  status text DEFAULT 'pending',
  expires_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_user_connections_user_id ON user_connections(user_id);
CREATE INDEX IF NOT EXISTS idx_user_connections_tool_name ON user_connections(tool_name);
CREATE INDEX IF NOT EXISTS idx_composio_tools_connection_id ON composio_tools(connection_id);
CREATE INDEX IF NOT EXISTS idx_composio_executions_user_id ON composio_executions(user_id);
CREATE INDEX IF NOT EXISTS idx_composio_executions_connection_id ON composio_executions(connection_id);
CREATE INDEX IF NOT EXISTS idx_composio_executions_created_at ON composio_executions(created_at);
CREATE INDEX IF NOT EXISTS idx_composio_oauth_sessions_state ON composio_oauth_sessions(state);
CREATE INDEX IF NOT EXISTS idx_composio_oauth_sessions_expires ON composio_oauth_sessions(expires_at);

-- Row Level Security
ALTER TABLE user_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE composio_tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE composio_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE composio_oauth_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can manage own connections" ON user_connections
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own connection tools" ON composio_tools
  FOR ALL USING (
    connection_id IN (SELECT id FROM user_connections WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can view own executions" ON composio_executions
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own OAuth sessions" ON composio_oauth_sessions
  FOR ALL USING (auth.uid() = user_id);
