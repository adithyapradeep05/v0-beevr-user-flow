import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const search = searchParams.get("search") || "";
  const team = searchParams.get("team") || "";
  const visibility = searchParams.get("visibility") || "";
  const status = searchParams.get("status") || "";

  const supabase = await createClient();

  let query = supabase
    .from("documents")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });

  if (search) {
    query = query.ilike("name", `%${search}%`);
  }

  if (team) {
    query = query.eq("team_id", team);
  }

  if (visibility) {
    query = query.eq("visibility", visibility);
  }

  if (status) {
    query = query.eq("indexing_status", status);
  }

  const { data, error, count } = await query.range(
    (page - 1) * limit,
    page * limit - 1
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const documents = data?.map((doc) => ({
    id: doc.id,
    name: doc.name,
    type: doc.file_type,
    mime_type: doc.mime_type,
    size: doc.file_size,
    team_id: doc.team_id,
    owner_id: doc.owner_id,
    visibility: doc.visibility,
    indexing_status: doc.indexing_status,
    tags: doc.tags || [],
    created_at: doc.created_at,
    updated_at: doc.updated_at,
    last_indexed: doc.last_indexed_at,
  })) || [];

  return NextResponse.json({
    documents,
    pagination: {
      page,
      limit,
      total: count || 0,
      totalPages: Math.ceil((count || 0) / limit),
    },
  });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const body = await request.json();

  const { name, file_type, mime_type, file_size, visibility, team_id, tags, permissions } = body;

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("documents")
    .insert({
      name,
      file_type,
      mime_type,
      file_size,
      visibility,
      team_id,
      owner_id: user.id,
      tags,
      permissions,
      indexing_status: "pending",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
