-- Brain Chat tables for session-based RAG chat

-- Brain chat sessions table
CREATE TABLE IF NOT EXISTS brain_chat_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Index for faster session lookups by workspace
CREATE INDEX IF NOT EXISTS idx_brain_chat_sessions_workspace_id ON brain_chat_sessions(workspace_id);
CREATE INDEX IF NOT EXISTS idx_brain_chat_sessions_user_id ON brain_chat_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_brain_chat_sessions_updated_at ON brain_chat_sessions(updated_at DESC);

-- Brain chat messages table
CREATE TABLE IF NOT EXISTS brain_chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES brain_chat_sessions(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  sources jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

-- Index for faster message lookups by session
CREATE INDEX IF NOT EXISTS idx_brain_chat_messages_session_id ON brain_chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_brain_chat_messages_created_at ON brain_chat_messages(created_at);

-- Auto-update updated_at on sessions
CREATE OR REPLACE FUNCTION update_brain_chat_session_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER update_brain_chat_sessions_timestamp
  BEFORE UPDATE ON brain_chat_sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_brain_chat_session_timestamp();