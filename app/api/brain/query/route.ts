import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { generateEmbedding, buildContextString, SearchResult } from "@/lib/rag";

export const runtime = "nodejs";
export const maxDuration = 30;

interface QueryRequest {
  query: string;
  limit?: number;
  threshold?: number;
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user's workspace
    const { data: profile } = await supabase
      .from("profiles")
      .select("current_workspace_id")
      .eq("id", user.id)
      .single();

    if (!profile?.current_workspace_id) {
      return NextResponse.json({ error: "No workspace found" }, { status: 400 });
    }

    const body: QueryRequest = await request.json();
    const { query, limit = 5, threshold = 0.7 } = body;

    if (!query || query.trim().length === 0) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    // Generate embedding for the query
    const queryEmbedding = await generateEmbedding(query);

    // Perform vector similarity search using Supabase RPC
    const { data: results, error } = await supabase.rpc("match_documents", {
      query_embedding: queryEmbedding,
      match_workspace_id: profile.current_workspace_id,
      match_limit: limit,
      match_threshold: threshold,
    });

    if (error) {
      console.error("Vector search error:", error);
      return NextResponse.json(
        { error: "Search failed. Please ensure the pgvector extension is enabled." },
        { status: 500 }
      );
    }

    const searchResults: SearchResult[] = results || [];

    // Build context string for LLM consumption
    const context = buildContextString(searchResults);

    return NextResponse.json({
      query,
      answer: context.length > 0 ? null : "No relevant documents found for your query.",
      context,
      sources: searchResults.map((r) => ({
        id: r.id,
        title: r.title,
        content: r.content,
        similarity: r.similarity,
        fileType: r.file_type,
      })),
      stats: {
        documentsFound: searchResults.length,
        queryEmbeddingDimensions: queryEmbedding.length,
      },
    });
  } catch (error) {
    console.error("Brain query error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Query failed" },
      { status: 500 }
    );
  }
}
