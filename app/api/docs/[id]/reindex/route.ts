import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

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

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get document
  const { data: doc, error: docError } = await supabase
    .from("docs")
    .select("id, name, type, storage_path, content")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (isMissingSchemaError(docError)) {
    return NextResponse.json(
      { error: "Documents are not available because the docs table is missing.", code: "docs_schema_missing" },
      { status: 503 }
    );
  }

  if (docError || !doc) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  // Update status to indexing
  await supabase
    .from("docs")
    .update({ status: "indexing" })
    .eq("id", id);

  // Delete existing chunks
  const { error: chunkDeleteError } = await supabase.from("doc_chunks").delete().eq("doc_id", id);
  if (isMissingSchemaError(chunkDeleteError)) {
    console.warn("Skipping chunk deletion because doc_chunks is missing:", chunkDeleteError?.message);
  }

  // Re-process document
  const { processDocument } = await import("@/lib/docs/processing");
  await processDocument(doc.id, doc.content || "", doc.type);

  // Update status to indexed
  await supabase
    .from("docs")
    .update({ status: "indexed", last_indexed_at: new Date().toISOString() })
    .eq("id", id);

  return NextResponse.json({ success: true, status: "indexed" });
}
