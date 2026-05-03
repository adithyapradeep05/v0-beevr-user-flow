import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  getSourceCredentials,
  updateSourceSyncStatus,
  decryptToken,
} from "@/lib/sources/oauth";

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
    let credentials = await getSourceCredentials(user.id, workspace.id, "slack");

    if (!credentials) {
      return NextResponse.json({ error: "Slack not connected" }, { status: 400 });
    }

    // Sync Slack channels
    const channelsResponse = await fetch(
      "https://slack.com/api/conversations.list",
      {
        headers: { Authorization: `Bearer ${credentials.access_token}` },
      }
    );

    const channelsData = await channelsResponse.json();
    const channels = channelsData.channels || [];

    // Get recent messages from public channels
    let totalMessages = 0;
    for (const channel of channels.slice(0, 10)) {
      if (channel.is_private) continue;

      const messagesResponse = await fetch(
        `https://slack.com/api/conversations.history?channel=${channel.id}&limit=100`,
        {
          headers: { Authorization: `Bearer ${credentials.access_token}` },
        }
      );

      const messagesData = await messagesResponse.json();
      totalMessages += messagesData.messages?.length || 0;
    }

    // Update sync status
    const { data: source } = await supabase
      .from("sources")
      .select("id")
      .eq("user_id", user.id)
      .eq("workspace_id", workspace.id)
      .eq("type", "slack")
      .single();

    if (source) {
      await updateSourceSyncStatus(source.id, "active", 0);
    }

    return NextResponse.json({
      success: true,
      stats: {
        channelsIndexed: channels.length,
        messagesIndexed: totalMessages,
      },
      lastSync: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Slack sync error:", error);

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
          .eq("type", "slack")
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