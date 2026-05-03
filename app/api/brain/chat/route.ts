import { createClient } from "@/lib/supabase/server";
import { addMemory, formatMemoriesForPrompt, searchMemories } from "@/lib/memory/client";
import { streamRAGQuery } from "@/lib/rag";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const text = await request.text();
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

function isMissingSchemaError(error: { code?: string; message?: string; details?: string } | null | undefined): boolean {
  if (!error) return false;
  const text = `${error.message ?? ""} ${error.details ?? ""}`.toLowerCase();
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    text.includes("does not exist") ||
    text.includes("schema cache")
  );
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { message, sessionId } = await readJsonBody(request);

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

    let currentSessionId = typeof sessionId === "string" ? sessionId : undefined;
    let canPersistChat = true;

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
        if (isMissingSchemaError(sessionError)) {
          canPersistChat = false;
          currentSessionId = `ephemeral-${Date.now()}`;
        } else {
          console.error("Session creation error:", sessionError);
          return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
        }
      } else {
        currentSessionId = newSession.id;
      }
    }

    // Store the user message when chat tables exist.
    if (canPersistChat) {
      const { error: messageError } = await supabase.from("brain_chat_messages").insert({
        session_id: currentSessionId,
        role: "user",
        content: message,
      });

      if (isMissingSchemaError(messageError)) {
        canPersistChat = false;
      } else if (messageError) {
        console.error("Message insert error:", messageError);
      }
    }

    // Get conversation history for context
    const { data: history, error: historyError } = canPersistChat
      ? await supabase
          .from("brain_chat_messages")
          .select("role, content")
          .eq("session_id", currentSessionId)
          .order("created_at", { ascending: true })
          .limit(20)
      : { data: [], error: null };

    if (isMissingSchemaError(historyError)) {
      canPersistChat = false;
    }

    const context = ((history || []) as Array<{ role: string; content: string }>).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      const memories = await searchMemories({
        query: message,
        userId: user.id,
        limit: 6,
      });
      const memoryContext = formatMemoriesForPrompt(memories);
      if (memoryContext) {
        context.unshift({
          role: "system",
          content: `Relevant long-term memory from Mem0:\n${memoryContext}`,
        });
      }
    } catch (error) {
      console.error("Memory search error:", error);
    }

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
              if (canPersistChat) {
                const { error: assistantMessageError } = await supabase.from("brain_chat_messages").insert({
                  session_id: currentSessionId,
                  role: "assistant",
                  content: fullResponse,
                });

                if (assistantMessageError && !isMissingSchemaError(assistantMessageError)) {
                  console.error("Assistant message insert error:", assistantMessageError);
                }
              }

              addMemory({
                content: `User asked: ${message}\nBeevr answered: ${fullResponse.slice(0, 2000)}`,
                userId: user.id,
                metadata: {
                  workspace_id: profile.current_workspace_id,
                  session_id: currentSessionId,
                  source: "brain_chat",
                },
              }).catch((error) => {
                console.error("Memory add error:", error);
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
      if (isMissingSchemaError(error)) {
        return NextResponse.json({
          sessions: [],
          warning: "Chat sessions are not available because the brain chat tables are missing.",
        });
      }
      return NextResponse.json({ error: "Failed to fetch sessions" }, { status: 500 });
    }

    return NextResponse.json({ sessions: sessions || [] });
  } catch (error) {
    console.error("Sessions API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
