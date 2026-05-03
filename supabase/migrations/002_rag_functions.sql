-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- RPC function for vector similarity search
-- Finds documents most similar to a query embedding using cosine similarity
CREATE OR REPLACE FUNCTION match_documents(
  query_embedding vector(1536),
  match_workspace_id uuid,
  match_limit integer DEFAULT 5,
  match_threshold float DEFAULT 0.7
)
RETURNS TABLE (
  id uuid,
  workspace_id uuid,
  title text,
  content text,
  file_type text,
  metadata jsonb,
  similarity float
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    d.id,
    d.workspace_id,
    d.title,
    d.content,
    d.file_type,
    d.metadata,
    1 - (d.embeddings <=> query_embedding) AS similarity
  FROM docs d
  WHERE d.workspace_id = match_workspace_id
    AND 1 - (d.embeddings <=> query_embedding) >= match_threshold
  ORDER BY d.embeddings <=> query_embedding
  LIMIT match_limit;
END;
$$;

-- RPC function for document ingestion with automatic embedding generation
-- Takes raw text content and generates embeddings before storing
CREATE OR REPLACE FUNCTION ingest_document(
  ing_workspace_id uuid,
  ing_title text,
  ing_content text,
  ing_file_type text,
  ing_metadata jsonb DEFAULT null
)
RETURNS TABLE (
  id uuid,
  title text,
  content text,
  file_type text,
  metadata jsonb,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_doc_id uuid;
  content_embedding vector(1536);
  char_count integer;
  chunk_size integer := 1024;
  chunk_start integer := 1;
  chunk_text text;
  chunk_embedding vector(1536);
BEGIN
  -- Create the document first (without embedding)
  INSERT INTO docs (workspace_id, title, content, file_type, metadata)
  VALUES (ing_workspace_id, ing_title, ing_content, ing_file_type, ing_metadata)
  RETURNING id INTO new_doc_id;

  -- Note: The actual embedding generation should happen in the application layer
  -- because it requires calling an external API (OpenAI). This function is here
  -- for cases where embeddings are pre-computed or for updating existing docs.

  RETURN QUERY
  SELECT
    d.id,
    d.title,
    d.content,
    d.file_type,
    d.metadata,
    d.created_at
  FROM docs d
  WHERE d.id = new_doc_id;
END;
$$;

-- RPC function to update document embedding
CREATE OR REPLACE FUNCTION update_document_embedding(
  doc_id uuid,
  new_embedding vector(1536)
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE docs
  SET embeddings = new_embedding
  WHERE id = doc_id;
END;
$$;

-- RPC function for batch similarity search across multiple documents
CREATE OR REPLACE FUNCTION batch_match_documents(
  query_embedding vector(1536),
  match_workspace_id uuid,
  match_limit integer DEFAULT 5,
  match_threshold float DEFAULT 0.7
)
RETURNS TABLE (
  id uuid,
  workspace_id uuid,
  title text,
  content text,
  file_type text,
  metadata jsonb,
  similarity float,
  rank integer
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    d.id,
    d.workspace_id,
    d.title,
    d.content,
    d.file_type,
    d.metadata,
    1 - (d.embeddings <=> query_embedding) AS similarity,
    ROW_NUMBER() OVER (ORDER BY d.embeddings <=> query_embedding) AS rank
  FROM docs d
  WHERE d.workspace_id = match_workspace_id
    AND 1 - (d.embeddings <=> query_embedding) >= match_threshold
  ORDER BY d.embeddings <=> query_embedding
  LIMIT match_limit;
END;
$$;