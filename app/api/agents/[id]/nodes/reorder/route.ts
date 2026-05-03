import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// PUT /api/agents/[id]/nodes/reorder - Reorder nodes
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

  const body = await request.json();
  const { node_ids } = body;

  if (!node_ids || !Array.isArray(node_ids)) {
    return NextResponse.json({ error: "node_ids array is required" }, { status: 400 });
  }

  // Update positions for each node
  const updates = node_ids.map((nodeId: string, index: number) =>
    supabase
      .from("workflow_nodes")
      .update({ position: index, updated_at: new Date().toISOString() })
      .eq("id", nodeId)
      .eq("agent_id", id)
  );

  const results = await Promise.all(updates);
  const errors = results.filter(r => r.error);

  if (errors.length > 0) {
    return NextResponse.json({ error: "Failed to reorder some nodes" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
