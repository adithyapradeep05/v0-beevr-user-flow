import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

// GET - List messages for a session
export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new Response("Unauthorized", { status: 401 });
    }

    const searchParams = req.nextUrl.searchParams;
    const sessionId = searchParams.get("sessionId");

    if (!sessionId) {
      return new Response("Session ID required", { status: 400 });
    }

    const { data: messages, error } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Failed to fetch messages:", error);
      return new Response("Failed to fetch messages", { status: 500 });
    }

    return Response.json({ messages });
  } catch (error) {
    console.error("Messages API error:", error);
    return new Response("Internal server error", { status: 500 });
  }
}

// POST - Create a new message
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new Response("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { session_id, role, content, sources_json = [] } = body;

    if (!session_id || !role || !content) {
      return new Response("Missing required fields", { status: 400 });
    }

    const { data: message, error } = await supabase
      .from("chat_messages")
      .insert({
        session_id,
        role,
        content,
        sources_json,
      })
      .select()
      .single();

    if (error) {
      console.error("Failed to create message:", error);
      return new Response("Failed to create message", { status: 500 });
    }

    // Update session's updated_at timestamp
    await supabase
      .from("chat_sessions")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", session_id);

    return Response.json({ message });
  } catch (error) {
    console.error("Messages API error:", error);
    return new Response("Internal server error", { status: 500 });
  }
}

// PATCH - Update a message (e.g., streaming complete)
export async function PATCH(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new Response("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { messageId, content } = body;

    if (!messageId) {
      return new Response("Message ID required", { status: 400 });
    }

    const { data: message, error } = await supabase
      .from("chat_messages")
      .update({ content })
      .eq("id", messageId)
      .select()
      .single();

    if (error) {
      console.error("Failed to update message:", error);
      return new Response("Failed to update message", { status: 500 });
    }

    return Response.json({ message });
  } catch (error) {
    console.error("Messages API error:", error);
    return new Response("Internal server error", { status: 500 });
  }
}