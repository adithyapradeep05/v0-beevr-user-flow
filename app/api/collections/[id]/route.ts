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

  const { data: collection, error } = await supabase
    .from("collections")
    .select(`
      *,
      docs(*)
    `)
    .eq("id", id)
    .eq("workspace_id", profile?.current_workspace_id)
    .single();

  if (error || !collection) {
    return NextResponse.json({ error: "Collection not found" }, { status: 404 });
  }

  return NextResponse.json(collection);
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

  // Get workspace
  const { data: profile } = await supabase
    .from("profiles")
    .select("current_workspace_id")
    .eq("id", user.id)
    .single();

  // Verify collection exists
  const { data: existing } = await supabase
    .from("collections")
    .select("id")
    .eq("id", id)
    .eq("workspace_id", profile?.current_workspace_id)
    .single();

  if (!existing) {
    return NextResponse.json({ error: "Collection not found" }, { status: 404 });
  }

  const body = await request.json();
  const { name, description, visibility, color, icon } = body;

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (name !== undefined) updates.name = name;
  if (description !== undefined) updates.description = description;
  if (visibility !== undefined) updates.visibility = visibility;
  if (color !== undefined) updates.color = color;
  if (icon !== undefined) updates.icon = icon;

  const { data: collection, error } = await supabase
    .from("collections")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(collection);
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
  const { data: existing } = await supabase
    .from("collections")
    .select("id")
    .eq("id", id)
    .eq("workspace_id", profile?.current_workspace_id)
    .single();

  if (!existing) {
    return NextResponse.json({ error: "Collection not found" }, { status: 404 });
  }

  // Remove doc associations
  await supabase.from("collection_docs").delete().eq("collection_id", id);

  // Delete collection
  const { error } = await supabase
    .from("collections")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}