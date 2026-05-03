import { createClient } from "@/lib/supabase/server";
import { streamRAGQuery } from "@/lib/rag";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "edge";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { message, sessionId, scope = "workspace", timeRange = "all" } = await request.json();

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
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

    let currentSessionId = sessionId;

    // Create a new session if none provided
    if (!currentSessionId) {
      const { data: newSession, error: sessionError } = await supabase
        .from("brain_chat_sessions")
        .insert({
          workspace_id: profile.current_workspace_id,
          user_id: user.id,
          title: message.slice(0, 100),
        })
        .select()
        .single();

      if (sessionError) {
        console.error("Session creation error:", sessionError);
        return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
      }

      currentSessionId = newSession.id;
    }

    // Store the user message
    await supabase.from("brain_chat_messages").insert({
      session_id: currentSessionId,
      role: "user",
      content: message,
    });

    // Get conversation history for context
    const { data: history } = await supabase
      .from("brain_chat_messages")
      .select("role, content")
      .eq("session_id", currentSessionId)
      .order("created_at", { ascending: true })
      .limit(20);

    const context = (history || []).map((m: any) => ({
      role: m.role,
      content: m.content,
    }));

    // Create a readable stream for SSE
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          let fullResponse = "";

          for await (const chunk of streamRAGQuery(
            message,
            profile.current_workspace_id,
            context
          )) {
            if (chunk.type === "text") {
              fullResponse += chunk.content;
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "text", content: chunk.content })}\n\n`));
            } else if (chunk.type === "source" && chunk.source) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "source", source: chunk.source })}\n\n`));
            } else if (chunk.type === "done") {
              // Store the assistant's response
              await supabase.from("brain_chat_messages").insert({
                session_id: currentSessionId,
                role: "assistant",
                content: fullResponse,
              });

              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "done", sessionId: currentSessionId })}\n\n`));
            }
          }
        } catch (error) {
          console.error("Stream error:", error);
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "error", message: "Failed to generate response" })}\n\n`));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "20");

    // Get user's workspace
    const { data: profile } = await supabase
      .from("profiles")
      .select("current_workspace_id")
      .eq("id", user.id)
      .single();

    if (!profile?.current_workspace_id) {
      return NextResponse.json({ error: "No workspace found" }, { status: 400 });
    }

    // List recent sessions
    const { data: sessions, error } = await supabase
      .from("brain_chat_sessions")
      .select(`
        id,
        title,
        created_at,
        updated_at,
        messages:brain_chat_messages(count)
      `)
      .eq("workspace_id", profile.current_workspace_id)
      .order("updated_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("Sessions fetch error:", error);
      return NextResponse.json({ error: "Failed to fetch sessions" }, { status: 500 });
    }

    return NextResponse.json({ sessions: sessions || [] });
  } catch (error) {
    console.error("Sessions API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
