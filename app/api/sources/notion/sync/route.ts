import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSourceCredentials, updateSourceSyncStatus } from "@/lib/sources/oauth";

export async function POST() {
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

    // Get stored credentials
    const credentials = await getSourceCredentials(user.id, workspace.id, "notion");

    if (!credentials) {
      return NextResponse.json({ error: "Notion not connected" }, { status: 400 });
    }

    // Search Notion for all accessible pages
    const searchResponse = await fetch("https://api.notion.com/v1/search", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${credentials.access_token}`,
        "Content-Type": "application/json",
        "Notion-Version": "2022-06-28",
      },
      body: JSON.stringify({
        filter: { property: "object", value: "page" },
        sort: { direction: "descending", timestamp: "last_edited_time" },
        page_size: 100,
      }),
    });

    const searchData = await searchResponse.json();
    const pages = searchData.results || [];

    // Also search for databases
    const databasesResponse = await fetch("https://api.notion.com/v1/search", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${credentials.access_token}`,
        "Content-Type": "application/json",
        "Notion-Version": "2022-06-28",
      },
      body: JSON.stringify({
        filter: { property: "object", value: "database" },
        page_size: 100,
      }),
    });

    const databasesData = await databasesResponse.json();
    const databases = databasesData.results || [];

    // Update sync status
    const { data: source } = await supabase
      .from("sources")
      .select("id")
      .eq("user_id", user.id)
      .eq("workspace_id", workspace.id)
      .eq("type", "notion")
      .single();

    if (source) {
      await updateSourceSyncStatus(source.id, "active", 0);
    }

    return NextResponse.json({
      success: true,
      stats: {
        pagesIndexed: pages.length,
        databasesIndexed: databases.length,
      },
      lastSync: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Notion sync error:", error);

    // Update error status
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: workspace } = await supabase
        .from("workspaces")
        .select("id")
        .eq("owner_id", user.id)
        .single();

      if (workspace) {
        const { data: source } = await supabase
          .from("sources")
          .select("id")
          .eq("user_id", user.id)
          .eq("workspace_id", workspace.id)
          .eq("type", "notion")
          .single();

        if (source) {
          await updateSourceSyncStatus(source.id, "error", 1);
        }
      }
    }

    return NextResponse.json(
      { error: "Sync failed", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}