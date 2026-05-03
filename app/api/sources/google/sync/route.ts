import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  getSourceCredentials,
  updateSourceSyncStatus,
  refreshGoogleToken,
} from "@/lib/sources/oauth";

function withQuery(url: string, params: Record<string, string | number>): string {
  const parsed = new URL(url);
  for (const [key, value] of Object.entries(params)) {
    parsed.searchParams.set(key, String(value));
  }
  return parsed.toString();
}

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
    let credentials = await getSourceCredentials(user.id, workspace.id, "google");

    if (!credentials) {
      return NextResponse.json({ error: "Google not connected" }, { status: 400 });
    }

    // Check if token needs refresh
    if (credentials.expires_at && credentials.expires_at < Date.now() + 300000) {
      if (credentials.refresh_token) {
        credentials = await refreshGoogleToken(credentials.refresh_token);
        // Store refreshed tokens
        const { storeSourceCredentials } = await import("@/lib/sources/oauth");
        await storeSourceCredentials(user.id, workspace.id, "google", credentials);
      }
    }

    // Sync Google Drive files
    const driveResponse = await fetch(withQuery("https://www.googleapis.com/drive/v3/files", {
      q: "trashed = false",
      fields: "files(id, name, mimeType, modifiedTime, parents)",
      pageSize: 100,
    }), {
      headers: { Authorization: `Bearer ${credentials.access_token}` },
    });

    const driveData = await driveResponse.json();
    const files = driveData.files || [];

    // Sync Gmail emails (just headers, not full content)
    const gmailResponse = await fetch(withQuery("https://gmail.googleapis.com/gmail/v1/users/me/messages", {
      q: "in:inbox newer_than:30d",
      maxResults: 50,
    }), {
      headers: { Authorization: `Bearer ${credentials.access_token}` },
    });

    const gmailData = await gmailResponse.json();
    const messages = gmailData.messages || [];

    // Update sync status
    const { data: source } = await supabase
      .from("sources")
      .select("id")
      .eq("user_id", user.id)
      .eq("workspace_id", workspace.id)
      .eq("type", "google")
      .single();

    if (source) {
      await updateSourceSyncStatus(source.id, "active", 0);
    }

    return NextResponse.json({
      success: true,
      stats: {
        filesIndexed: files.length,
        emailsIndexed: messages.length,
      },
      lastSync: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Google sync error:", error);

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
          .eq("type", "google")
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
