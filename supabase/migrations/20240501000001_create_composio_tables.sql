-- Composio tables for tool executions and connections
-- Run this migration in your Supabase SQL editor

-- Composio connections table
CREATE TABLE IF NOT EXISTS composio_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  app_name TEXT NOT NULL,
  connection_type TEXT NOT NULL,
  enabled BOOLEAN DEFAULT true,
  expires_at TIMESTAMP WITH TIME ZONE,
  metadata JSONB DEFAULT '{}'  ,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, app_name)
);

-- Composio tool executions log
CREATE TABLE IF NOT EXISTS composio_tool_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  connection_id UUID REFERENCES composio_connections(id) ON DELETE SET NULL,
  tool_name TEXT NOT NULL,
  parameters_json JSONB DEFAULT '{}'  ,
  result_json JSONB,
  status TEXT NOT NULL CHECK (status IN ('success', 'error', 'timeout')),
  error TEXT,
  execution_time_ms INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_composio_tool_executions_user_id ON composio_tool_executions(user_id);
CREATE INDEX IF NOT EXISTS idx_composio_tool_executions_created_at ON composio_tool_executions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_composio_connections_user_id ON composio_connections(user_id);

-- Enable RLS
ALTER TABLE composio_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE composio_tool_executions ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Users can view their own connections" ON composio_connections FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own connections" ON composio_connections FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own connections" ON composio_connections FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own connections" ON composio_connections FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Users can view their own execution history" ON composio_tool_executions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own execution logs" ON composio_tool_executions FOR INSERT WITH CHECK (auth.uid() = user_id);
