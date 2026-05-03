import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getConnectedSources, deleteSource } from "@/lib/sources/oauth";

type OAuthSourceType = "google" | "slack" | "notion";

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

function normalizeSourceType(type: unknown): OAuthSourceType | "demo" | null {
  if (type === "google" || type === "drive" || type === "gmail") return "google";
  if (type === "slack") return "slack";
  if (type === "notion") return "notion";
  if (type === "demo") return "demo";
  return null;
}

async function getWorkspaceId(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  bodyWorkspaceId?: unknown
): Promise<string | null> {
  if (typeof bodyWorkspaceId === "string" && bodyWorkspaceId.length > 0) {
    return bodyWorkspaceId;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("current_workspace_id")
    .eq("id", userId)
    .single();

  if (profile?.current_workspace_id) {
    return profile.current_workspace_id;
  }

  const { data: workspace } = await supabase
    .from("workspaces")
    .select("id")
    .eq("owner_id", userId)
    .single();

  return workspace?.id ?? null;
}

export async function GET() {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const workspaceId = await getWorkspaceId(supabase, user.id);

    if (!workspaceId) {
      return NextResponse.json({ error: "No workspace found" }, { status: 400 });
    }

    const sources = await getConnectedSources(workspaceId);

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
    if (isMissingSchemaError(error as { code?: string; message?: string; details?: string })) {
      return NextResponse.json({
        sources: [],
        warning: "Sources are not available because the sources table is missing.",
      });
    }
    return NextResponse.json(
      { error: "Failed to get sources" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await readJsonBody(request);
    const sourceType = normalizeSourceType(body.type);

    if (!sourceType) {
      return NextResponse.json(
        { error: "Unsupported source type", supported: ["drive", "gmail", "google", "slack", "notion", "demo"] },
        { status: 400 }
      );
    }

    const workspaceId = await getWorkspaceId(supabase, user.id, body.workspace_id);

    if (!workspaceId) {
      return NextResponse.json({ error: "No workspace found" }, { status: 400 });
    }

    if (sourceType === "demo") {
      return NextResponse.json(
        {
          success: true,
          source: {
            id: "demo",
            type: "demo",
            status: "active",
            metadata: { name: body.name ?? "Demo data", onboarding: true },
          },
          persisted: false,
        },
        { status: 201 }
      );
    }

    const metadata = {
      name: body.name ?? sourceType,
      onboarding: true,
      requested_type: body.type,
    };

    const { data: existing, error: existingError } = await supabase
      .from("sources")
      .select("id")
      .eq("user_id", user.id)
      .eq("workspace_id", workspaceId)
      .eq("type", sourceType)
      .maybeSingle();

    if (isMissingSchemaError(existingError)) {
      return NextResponse.json(
        {
          success: true,
          source: { id: `${sourceType}-pending`, type: sourceType, status: "disconnected", metadata },
          persisted: false,
          warning: "Sources table is missing; accepted onboarding source selection without persisting it.",
        },
        { status: 201 }
      );
    }

    const query = existing
      ? supabase
          .from("sources")
          .update({ metadata, status: "disconnected", updated_at: new Date().toISOString() })
          .eq("id", existing.id)
      : supabase.from("sources").insert({
          user_id: user.id,
          workspace_id: workspaceId,
          type: sourceType,
          credentials: {},
          metadata,
          status: "disconnected",
        });

    const { data: source, error } = await query.select("id, type, status, metadata").single();

    if (error) {
      if (isMissingSchemaError(error)) {
        return NextResponse.json(
          {
            success: true,
            source: { id: `${sourceType}-pending`, type: sourceType, status: "disconnected", metadata },
            persisted: false,
            warning: "Sources table is missing; accepted onboarding source selection without persisting it.",
          },
          { status: 201 }
        );
      }

      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, source, persisted: true }, { status: 201 });
  } catch (error) {
    console.error("Create source error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create source" },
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
    const type = normalizeSourceType(searchParams.get("type"));

    if (!type || type === "demo") {
      return NextResponse.json({ error: "Source type required" }, { status: 400 });
    }

    const workspaceId = await getWorkspaceId(supabase, user.id);

    if (!workspaceId) {
      return NextResponse.json({ error: "No workspace found" }, { status: 400 });
    }

    await deleteSource(user.id, workspaceId, type);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete source error:", error);
    return NextResponse.json(
      { error: "Failed to delete source" },
      { status: 500 }
    );
  }
}
