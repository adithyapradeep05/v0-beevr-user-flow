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

  const { data: doc, error } = await supabase
    .from("docs")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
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
  const { data: existingDoc } = await supabase
    .from("docs")
    .select("workspace_id")
    .eq("id", id)
    .single();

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

  const body = await request.json();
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
  const body = await request.json();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Verify document exists and access
  const { data: existingDoc } = await supabase
    .from("docs")
    .select("workspace_id")
    .eq("id", id)
    .single();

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
  const { data: existingDoc } = await supabase
    .from("docs")
    .select("workspace_id")
    .eq("id", id)
    .single();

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
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
