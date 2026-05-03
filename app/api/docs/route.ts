import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { uploadFile, processDocument } from "@/lib/docs/processing";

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
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (search) {
    query = query.ilike("name", `%${search}%`);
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

  const body = await request.json();
  const { name, type, size, storage_path, content, metadata, collection_id } =
    body;

  // Create document record
  const { data: doc, error: docError } = await supabase
    .from("docs")
    .insert({
      user_id: user.id,
      name,
      type,
      size,
      storage_path,
      metadata,
      collection_id,
      status: "pending",
    })
    .select()
    .single();

  if (docError) {
    return NextResponse.json({ error: docError.message }, { status: 500 });
  }

  // Process document in background
  if (content) {
    await processDocument(doc.id, content, type);
  }

  return NextResponse.json(doc, { status: 201 });
}