import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// PUT /api/agents/[id]/nodes/[nodeId] - Update a node
// DELETE /api/agents/[id]/nodes/[nodeId] - Delete a node
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string; nodeId: string }> }
) {
  const supabase = await createClient();
  const { id, nodeId } = await params;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { type, label, config, position, risk_level } = body;

  const { data: node, error } = await supabase
    .from("workflow_nodes")
    .update({
      ...(type && { type }),
      ...(label !== undefined && { label }),
      ...(config && { config }),
      ...(position !== undefined && { position }),
      ...(risk_level && { risk_level }),
      updated_at: new Date().toISOString(),
    })
    .eq("id", nodeId)
    .eq("agent_id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!node) {
    return NextResponse.json({ error: "Node not found" }, { status: 404 });
  }

  return NextResponse.json(node);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; nodeId: string }> }
) {
  const supabase = await createClient();
  const { id, nodeId } = await params;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { error } = await supabase
    .from("workflow_nodes")
    .delete()
    .eq("id", nodeId)
    .eq("agent_id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
