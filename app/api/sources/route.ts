import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getConnectedSources, deleteSource } from "@/lib/sources/oauth";

export async function GET() {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get user's workspace
    const { data: workspace } = await supabase
      .from("workspaces")
      .select("id")
      .eq("owner_id", user.id)
      .single();

    if (!workspace) {
      return NextResponse.json({ error: "No workspace found" }, { status: 400 });
    }

    const sources = await getConnectedSources(workspace.id);

    return NextResponse.json({
      sources: sources.map((source) => ({
        id: source.id,
        type: source.type,
        status: source.status,
        metadata: source.metadata,
        last_sync_at: source.last_sync_at,
        sync_errors: source.sync_errors,
        created_at: source.created_at,
      })),
    });
  } catch (error) {
    console.error("Get sources error:", error);
    return NextResponse.json(
      { error: "Failed to get sources" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") as "google" | "slack" | "notion" | null;

    if (!type) {
      return NextResponse.json({ error: "Source type required" }, { status: 400 });
    }

    // Get user's workspace
    const { data: workspace } = await supabase
      .from("workspaces")
      .select("id")
      .eq("owner_id", user.id)
      .single();

    if (!workspace) {
      return NextResponse.json({ error: "No workspace found" }, { status: 400 });
    }

    await deleteSource(user.id, workspace.id, type);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete source error:", error);
    return NextResponse.json(
      { error: "Failed to delete source" },
      { status: 500 }
    );
  }
}