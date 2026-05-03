import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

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

  // Get workspace
  const { data: profile } = await supabase
    .from("profiles")
    .select("current_workspace_id")
    .eq("id", user.id)
    .single();

  // Verify collection exists
  const { data: collection } = await supabase
    .from("collections")
    .select("id")
    .eq("id", id)
    .eq("workspace_id", profile?.current_workspace_id)
    .single();

  if (!collection) {
    return NextResponse.json({ error: "Collection not found" }, { status: 404 });
  }

  // Get docs in collection
  const { data: docs, error } = await supabase
    .from("collection_docs")
    .select(`
      doc:docs(
        *,
        tags:doc_tags(tag:tags(*))
      )
    `)
    .eq("collection_id", id)
    .order("added_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(docs?.map((d) => d.doc) || []);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { id } = await params;
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get workspace
  const { data: profile } = await supabase
    .from("profiles")
    .select("current_workspace_id")
    .eq("id", user.id)
    .single();

  // Verify collection exists
  const { data: collection } = await supabase
    .from("collections")
    .select("id")
    .eq("id", id)
    .eq("workspace_id", profile?.current_workspace_id)
    .single();

  if (!collection) {
    return NextResponse.json({ error: "Collection not found" }, { status: 404 });
  }

  const body = await request.json();
  const { doc_ids } = body;

  if (!doc_ids || !Array.isArray(doc_ids)) {
    return NextResponse.json({ error: "doc_ids array required" }, { status: 400 });
  }

  // Add docs to collection
  const inserts = doc_ids.map((docId: string) => ({
    collection_id: id,
    doc_id: docId,
    added_by: user.id,
  }));

  const { error } = await supabase
    .from("collection_docs")
    .upsert(inserts, { onConflict: "collection_id,doc_id" });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, added: doc_ids.length });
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

  // Get workspace
  const { data: profile } = await supabase
    .from("profiles")
    .select("current_workspace_id")
    .eq("id", user.id)
    .single();

  // Verify collection exists
  const { data: collection } = await supabase
    .from("collections")
    .select("id")
    .eq("id", id)
    .eq("workspace_id", profile?.current_workspace_id)
    .single();

  if (!collection) {
    return NextResponse.json({ error: "Collection not found" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const docId = searchParams.get("doc_id");

  if (!docId) {
    return NextResponse.json({ error: "doc_id required" }, { status: 400 });
  }

  const { error } = await supabase
    .from("collection_docs")
    .delete()
    .eq("collection_id", id)
    .eq("doc_id", docId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}