import { createClient } from "@/lib/supabase/server";
import { generateSuggestions } from "@/lib/rag";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId, query, answer } = await request.json();

    if (!sessionId || !query || !answer) {
      return NextResponse.json(
        { error: "Session ID, query, and answer are required" },
        { status: 400 }
      );
    }

    // Get the session and verify access
    const { data: session } = await supabase
      .from("brain_chat_sessions")
      .select("workspace_id")
      .eq("id", sessionId)
      .single();

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    // Get conversation history for context
    const { data: history } = await supabase
      .from("brain_chat_messages")
      .select("role, content")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: true })
      .limit(20);

    const context = (history || []).map((m: any) => ({
      role: m.role,
      content: m.content,
    }));

    // Generate suggestions
    const suggestions = await generateSuggestions(query, answer, context);

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error("Suggestions API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}