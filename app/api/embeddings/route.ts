import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { generateEmbeddingsBatch, chunkText, EMBEDDING_DIMENSIONS } from "@/lib/rag";

export const runtime = "nodejs";
export const maxDuration = 120;

interface EmbeddingsRequest {
  texts?: string[];
  documents?: Array<{
    id: string;
    content: string;
    chunkSize?: number;
    chunkOverlap?: number;
  }>;
  returnChunks?: boolean;
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body: EmbeddingsRequest = await request.json();
    const { texts, documents, returnChunks = false } = body;

    if (!texts && !documents) {
      return NextResponse.json(
        { error: "Either 'texts' or 'documents' must be provided" },
        { status: 400 }
      );
    }

    const results: {
      embeddings?: number[][];
      chunks?: Array<{
        documentId: string;
        text: string;
        startIndex: number;
        endIndex: number;
        chunkIndex: number;
      }>;
      model: string;
      dimensions: number;
      count: number;
    } = {
      model: "text-embedding-3-small",
      dimensions: EMBEDDING_DIMENSIONS,
      count: 0,
    };

    if (texts && texts.length > 0) {
      // Batch embed provided texts
      if (texts.length > 1000) {
        return NextResponse.json(
          { error: "Maximum 1000 texts per batch" },
          { status: 400 }
        );
      }

      const embeddings = await generateEmbeddingsBatch(texts);
      results.embeddings = embeddings;
      results.count = embeddings.length;
    }

    if (documents && documents.length > 0) {
      // Chunk and embed documents
      const allChunks: Array<{
        documentId: string;
        text: string;
        startIndex: number;
        endIndex: number;
        chunkIndex: number;
      }> = [];
      const allTexts: string[] = [];

      for (const doc of documents) {
        const chunks = chunkText(doc.content, doc.chunkSize || 512, doc.chunkOverlap || 50);
        for (const chunk of chunks) {
          allChunks.push({
            documentId: doc.id,
            text: chunk.text,
            startIndex: chunk.startIndex,
            endIndex: chunk.endIndex,
            chunkIndex: chunk.chunkIndex,
          });
          allTexts.push(chunk.text);
        }
      }

      if (allTexts.length > 10000) {
        return NextResponse.json(
          { error: "Maximum 10000 chunks across all documents" },
          { status: 400 }
        );
      }

      const embeddings = await generateEmbeddingsBatch(allTexts);

      if (returnChunks) {
        results.chunks = allChunks;
      }
      results.embeddings = embeddings;
      results.count = embeddings.length;
    }

    return NextResponse.json(results);
  } catch (error) {
    console.error("Embeddings error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Embedding generation failed" },
      { status: 500 }
    );
  }
}
