import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();
  const body = await request.json();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: doc } = await supabase
    .from("documents")
    .select("owner_id")
    .eq("id", id)
    .single();

  if (!doc || doc.owner_id !== user.id) {
    return NextResponse.json(
      { error: "Not authorized to update this document" },
      { status: 403 }
    );
  }

  const updateData: Record<string, unknown> = {};

  if (body.name !== undefined) updateData.name = body.name;
  if (body.visibility !== undefined) updateData.visibility = body.visibility;
  if (body.tags !== undefined) updateData.tags = body.tags;
  if (body.permissions !== undefined) updateData.permissions = body.permissions;
  if (body.team_id !== undefined) updateData.team_id = body.team_id;
  if (body.indexing_status !== undefined) updateData.indexing_status = body.indexing_status;

  updateData.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from("documents")
    .update(updateData)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: doc } = await supabase
    .from("documents")
    .select("owner_id")
    .eq("id", id)
    .single();

  if (!doc || doc.owner_id !== user.id) {
    return NextResponse.json(
      { error: "Not authorized to delete this document" },
      { status: 403 }
    );
  }

  await supabase.from("chunks").delete().eq("document_id", id);

  const { error } = await supabase.from("documents").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
