import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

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

  if (docError || !doc) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  // Update status to indexing
  await supabase
    .from("docs")
    .update({ status: "indexing" })
    .eq("id", id);

  // Delete existing chunks
  await supabase.from("doc_chunks").delete().eq("doc_id", id);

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