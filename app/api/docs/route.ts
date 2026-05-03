import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { processDocument } from "@/lib/docs/processing";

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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const search = searchParams.get("search") || "";
  const status = searchParams.get("status");
  const collectionId = searchParams.get("collection_id");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

  let query = supabase
    .from("docs")
    .select(
      `
      *,
      collection:collections(name),
      tags:doc_tags(tag:tags(name))
    `,
      { count: "exact" }
    )
    .eq("workspace_id", profile.current_workspace_id)
    .order("created_at", { ascending: false });

  if (search) {
    query = query.ilike("title", `%${search}%`);
  }

  if (status) {
    query = query.eq("status", status);
  }

  if (collectionId) {
    query = query.eq("collection_id", collectionId);
  }

  const { data, count, error } = await query.range(
    (page - 1) * limit,
    page * limit - 1
  );

  if (error) {
    if (isMissingSchemaError(error)) {
      return NextResponse.json({
        docs: [],
        pagination: { page, limit, total: 0, pages: 0 },
        warning: "Documents are not available because the docs table is missing.",
      });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    docs: data || [],
    pagination: {
      page,
      limit,
      total: count || 0,
      pages: Math.ceil((count || 0) / limit),
    },
  });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

  const body = await readJsonBody(request);
  const { name, type, size, storage_path, content, metadata, collection_id } = body;

  // Create document record
  const { data: doc, error: docError } = await supabase
    .from("docs")
    .insert({
      workspace_id: profile.current_workspace_id,
      user_id: user.id,
      name,
      title: name,
      type,
      file_type: type,
      size,
      storage_path,
      content,
      metadata,
      collection_id,
      status: "pending",
    })
    .select()
    .single();

  if (docError) {
    if (isMissingSchemaError(docError)) {
      return NextResponse.json(
        {
          error: "Documents are not available because the docs table is missing.",
          code: "docs_schema_missing",
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: docError.message }, { status: 500 });
  }

  // Process document in background
  if (typeof content === "string" && content.length > 0) {
    await processDocument(doc.id, content, typeof type === "string" ? type : "unknown");
  }

  return NextResponse.json(doc, { status: 201 });
}
