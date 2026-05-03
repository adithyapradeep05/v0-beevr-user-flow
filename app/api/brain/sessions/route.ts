import { createClient } from "@/lib/supabase/server";
import { NextRequest } from "next/server";

// GET - List all sessions for the user
export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new Response("Unauthorized", { status: 401 });
    }

    // Get user profile for org_id
    const { data: profile } = await supabase
      .from("profiles")
      .select("org_id")
      .eq("id", user.id)
      .single();

    if (!profile?.org_id) {
      return new Response("Organization not found", { status: 400 });
    }

    // Get search params for filtering
    const searchParams = req.nextUrl.searchParams;
    const limit = parseInt(searchParams.get("limit") || "20");
    const offset = parseInt(searchParams.get("offset") || "0");

    const { data: sessions, error } = await supabase
      .from("chat_sessions")
      .select("*")
      .eq("org_id", profile.org_id)
      .order("updated_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("Failed to fetch sessions:", error);
      return new Response("Failed to fetch sessions", { status: 500 });
    }

    return Response.json({ sessions });
  } catch (error) {
    console.error("Sessions API error:", error);
    return new Response("Internal server error", { status: 500 });
  }
}

// POST - Create a new session
export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new Response("Unauthorized", { status: 401 });
    }

    // Get user profile for org_id
    const { data: profile } = await supabase
      .from("profiles")
      .select("org_id")
      .eq("id", user.id)
      .single();

    if (!profile?.org_id) {
      return new Response("Organization not found", { status: 400 });
    }

    const body = await req.json();
    const { title, team_space_id } = body;

    const { data: session, error } = await supabase
      .from("chat_sessions")
      .insert({
        org_id: profile.org_id,
        title: title || "New conversation",
        team_space_id: team_space_id || null,
      })
      .select()
      .single();

    if (error) {
      console.error("Failed to create session:", error);
      return new Response("Failed to create session", { status: 500 });
    }

    return Response.json({ session });
  } catch (error) {
    console.error("Sessions API error:", error);
    return new Response("Internal server error", { status: 500 });
  }
}

// PATCH - Update a session (e.g., rename)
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
    const { sessionId, title } = body;

    const { data: session, error } = await supabase
      .from("chat_sessions")
      .update({ title, updated_at: new Date().toISOString() })
      .eq("id", sessionId)
      .select()
      .single();

    if (error) {
      console.error("Failed to update session:", error);
      return new Response("Failed to update session", { status: 500 });
    }

    return Response.json({ session });
  } catch (error) {
    console.error("Sessions API error:", error);
    return new Response("Internal server error", { status: 500 });
  }
}

// DELETE - Delete a session
export async function DELETE(req: NextRequest) {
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

    const { error } = await supabase
      .from("chat_sessions")
      .delete()
      .eq("id", sessionId);

    if (error) {
      console.error("Failed to delete session:", error);
      return new Response("Failed to delete session", { status: 500 });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error("Sessions API error:", error);
    return new Response("Internal server error", { status: 500 });
  }
}