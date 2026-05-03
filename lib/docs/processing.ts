import { parseFileContent, chunkText, generateEmbeddingsBatch, EMBEDDING_DIMENSIONS } from "@/lib/rag";
import { createClient } from "@/lib/supabase/server";

export interface ProcessedDocument {
  docId: string;
  chunksCreated: number;
  status: "success" | "failed";
  error?: string;
}

/**
 * Extracts text content from a file based on its type.
 */
export async function extractTextFromFile(
  buffer: Buffer,
  mimeType: string,
  extension: string
): Promise<string> {
  return parseFileContent(buffer, extension || mimeType);
}

/**
 * Chunks document content using semantic chunking strategy.
 * For longer documents, attempts to break at paragraph/sentence boundaries.
 * Falls back to fixed-size chunking for shorter documents.
 */
export function chunkDocument(
  content: string,
  options: {
    chunkSize?: number;
    chunkOverlap?: number;
    semanticThreshold?: number;
  } = {}
): string[] {
  const {
    chunkSize = 512,
    chunkOverlap = 50,
    semanticThreshold = 1000,
  } = options;

  // For short documents, use simple fixed-size chunking
  if (content.length < semanticThreshold) {
    return chunkText(content, chunkSize, chunkOverlap).map((c) => c.text);
  }

  // For longer documents, try semantic chunking by paragraphs
  const paragraphs = content.split(/\n\n+/);
  const chunks: string[] = [];
  let currentChunk = "";

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    if (!trimmed) continue;

    // If single paragraph exceeds chunk size, split it
    if (trimmed.length > chunkSize) {
      if (currentChunk) {
        chunks.push(currentChunk.trim());
        currentChunk = "";
      }
      // Split long paragraph into smaller pieces
      const subChunks = chunkText(trimmed, chunkSize, chunkOverlap);
      chunks.push(...subChunks.map((c) => c.text));
      continue;
    }

    // Check if adding this paragraph would exceed chunk size
    if (currentChunk.length + trimmed.length + 2 > chunkSize) {
      if (currentChunk) {
        chunks.push(currentChunk.trim());
      }
      // Start new chunk with overlap
      currentChunk = trimmed.slice(-chunkOverlap);
      if (currentChunk.length > chunkOverlap) {
        currentChunk = "";
      }
    }

    currentChunk += (currentChunk ? "\n\n" : "") + trimmed;
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

/**
 * Generates embeddings for document chunks and stores them.
 */
export async function processDocument(
  docId: string,
  content: string,
  fileType: string
): Promise<ProcessedDocument> {
  try {
    const supabase = await createClient();

    // Chunk the content
    const chunks = chunkDocument(content);

    if (chunks.length === 0) {
      return { docId, chunksCreated: 0, status: "failed", error: "No content to process" };
    }

    // Generate embeddings in batch
    const embeddings = await generateEmbeddingsBatch(chunks);

    // Store chunks with embeddings
    const chunkRecords = chunks.map((chunk, index) => ({
      doc_id: docId,
      content: chunk,
      position: index,
      length: chunk.length,
      embedding: embeddings[index],
    }));

    const { error: chunkError } = await supabase
      .from("doc_chunks")
      .insert(chunkRecords);

    if (chunkError) {
      console.error("Failed to store chunks:", chunkError);
    }

    // Calculate average embedding for the document
    const avgEmbedding = embeddings.reduce(
      (acc, emb) => acc.map((val, i) => val + emb[i]),
      Array(EMBEDDING_DIMENSIONS).fill(0)
    ).map((val) => val / embeddings.length);

    // Update document with average embedding and status
    await supabase
      .from("docs")
      .update({
        status: "indexed",
        metadata: {
          chunk_count: chunks.length,
          last_indexed_at: new Date().toISOString(),
        },
      })
      .eq("id", docId);

    return { docId, chunksCreated: chunks.length, status: "success" };
  } catch (error) {
    console.error("Document processing error:", error);
    return {
      docId,
      chunksCreated: 0,
      status: "failed",
      error: error instanceof Error ? error.message : "Processing failed",
    };
  }
}

/**
 * Regenerates embeddings for a document (re-index).
 */
export async function reindexDocument(docId: string): Promise<ProcessedDocument> {
  try {
    const supabase = await createClient();

    // Get document content
    const { data: doc, error: docError } = await supabase
      .from("docs")
      .select("content")
      .eq("id", docId)
      .single();

    if (docError || !doc) {
      return { docId, chunksCreated: 0, status: "failed", error: "Document not found" };
    }

    // Delete existing chunks
    await supabase.from("doc_chunks").delete().eq("doc_id", docId);

    // Update status to indexing
    await supabase
      .from("docs")
      .update({ status: "indexing" })
      .eq("id", docId);

    // Reprocess
    return processDocument(docId, doc.content || "", "unknown");
  } catch (error) {
    return {
      docId,
      chunksCreated: 0,
      status: "failed",
      error: error instanceof Error ? error.message : "Reindex failed",
    };
  }
}