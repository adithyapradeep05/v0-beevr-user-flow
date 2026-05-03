import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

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

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { id } = await params;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: doc, error } = await supabase
    .from("docs")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    if (isMissingSchemaError(error)) {
      return NextResponse.json(
        { error: "Documents are not available because the docs table is missing.", code: "docs_schema_missing" },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!doc) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  // Verify workspace access
  const { data: profile } = await supabase
    .from("profiles")
    .select("current_workspace_id")
    .eq("id", user.id)
    .single();

  if (doc.workspace_id !== profile?.current_workspace_id) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }

  return NextResponse.json(doc);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { id } = await params;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Verify document exists and access
  const { data: existingDoc, error: existingError } = await supabase
    .from("docs")
    .select("workspace_id")
    .eq("id", id)
    .single();

  if (isMissingSchemaError(existingError)) {
    return NextResponse.json(
      { error: "Documents are not available because the docs table is missing.", code: "docs_schema_missing" },
      { status: 503 }
    );
  }

  if (!existingDoc) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  // Verify workspace access
  const { data: profile } = await supabase
    .from("profiles")
    .select("current_workspace_id")
    .eq("id", user.id)
    .single();

  if (existingDoc.workspace_id !== profile?.current_workspace_id) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }

  const body = await readJsonBody(request);
  const { title, content, metadata } = body;

  const { data: doc, error } = await supabase
    .from("docs")
    .update({
      ...(title !== undefined && { title }),
      ...(content !== undefined && { content }),
      ...(metadata !== undefined && { metadata }),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    if (isMissingSchemaError(error)) {
      return NextResponse.json(
        { error: "Documents are not available because the docs table is missing.", code: "docs_schema_missing" },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(doc);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { id } = await params;
  const body = await readJsonBody(request);

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Verify document exists and access
  const { data: existingDoc, error: existingError } = await supabase
    .from("docs")
    .select("workspace_id")
    .eq("id", id)
    .single();

  if (isMissingSchemaError(existingError)) {
    return NextResponse.json(
      { error: "Documents are not available because the docs table is missing.", code: "docs_schema_missing" },
      { status: 503 }
    );
  }

  if (!existingDoc) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  // Verify workspace access
  const { data: profile } = await supabase
    .from("profiles")
    .select("current_workspace_id")
    .eq("id", user.id)
    .single();

  if (existingDoc.workspace_id !== profile?.current_workspace_id) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }

  const { title, content, metadata } = body;

  const { data: doc, error } = await supabase
    .from("docs")
    .update({
      ...(title !== undefined && { title }),
      ...(content !== undefined && { content }),
      ...(metadata !== undefined && { metadata }),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    if (isMissingSchemaError(error)) {
      return NextResponse.json(
        { error: "Documents are not available because the docs table is missing.", code: "docs_schema_missing" },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(doc);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { id } = await params;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Verify document exists and access
  const { data: existingDoc, error: existingError } = await supabase
    .from("docs")
    .select("workspace_id")
    .eq("id", id)
    .single();

  if (isMissingSchemaError(existingError)) {
    return NextResponse.json(
      { error: "Documents are not available because the docs table is missing.", code: "docs_schema_missing" },
      { status: 503 }
    );
  }

  if (!existingDoc) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  // Verify workspace access
  const { data: profile } = await supabase
    .from("profiles")
    .select("current_workspace_id")
    .eq("id", user.id)
    .single();

  if (existingDoc.workspace_id !== profile?.current_workspace_id) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }

  const { error } = await supabase
    .from("docs")
    .delete()
    .eq("id", id);

  if (error) {
    if (isMissingSchemaError(error)) {
      return NextResponse.json(
        { error: "Documents are not available because the docs table is missing.", code: "docs_schema_missing" },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
