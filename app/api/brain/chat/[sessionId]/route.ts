import { createClient } from "@/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId } = await params;

    // Get the session and verify access
    const { data: session, error: sessionError } = await supabase
      .from("brain_chat_sessions")
      .select("workspace_id")
      .eq("id", sessionId)
      .single();

    if (isMissingSchemaError(sessionError)) {
      return NextResponse.json({
        messages: [],
        warning: "Chat messages are not available because the brain chat tables are missing.",
      });
    }

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    // Verify user has access to this workspace
    const { data: profile } = await supabase
      .from("profiles")
      .select("current_workspace_id")
      .eq("id", user.id)
      .single();

    if (session.workspace_id !== profile?.current_workspace_id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    // Get messages for the session
    const { data: messages, error } = await supabase
      .from("brain_chat_messages")
      .select(`
        id,
        role,
        content,
        created_at,
        sources
      `)
      .eq("session_id", sessionId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Messages fetch error:", error);
      if (isMissingSchemaError(error)) {
        return NextResponse.json({
          messages: [],
          warning: "Chat messages are not available because the brain chat tables are missing.",
        });
      }
      return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
    }

    return NextResponse.json({ messages: messages || [] });
  } catch (error) {
    console.error("Session messages API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { sessionId } = await params;

    // Get the session and verify ownership
    const { data: session, error: sessionError } = await supabase
      .from("brain_chat_sessions")
      .select("workspace_id, user_id")
      .eq("id", sessionId)
      .single();

    if (isMissingSchemaError(sessionError)) {
      return NextResponse.json({
        success: true,
        warning: "Chat sessions are not available because the brain chat tables are missing.",
      });
    }

    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    // Only allow delete by session owner
    if (session.user_id !== user.id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    // Delete messages first
    await supabase
      .from("brain_chat_messages")
      .delete()
      .eq("session_id", sessionId);

    // Delete the session
    const { error } = await supabase
      .from("brain_chat_sessions")
      .delete()
      .eq("id", sessionId);

    if (error) {
      console.error("Session delete error:", error);
      return NextResponse.json({ error: "Failed to delete session" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Session delete API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
