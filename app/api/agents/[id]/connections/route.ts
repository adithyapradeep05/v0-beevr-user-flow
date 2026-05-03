import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// POST /api/agents/[id]/connections - Create a connection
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

  const body = await request.json();
  const { source_node_id, target_node_id, config } = body;

  if (!source_node_id || !target_node_id) {
    return NextResponse.json({ error: "Source and target node IDs are required" }, { status: 400 });
  }

  const { data: connection, error } = await supabase
    .from("workflow_nodes")
    .insert({
      agent_id: id,
      type: "connection",
      label: "connection",
      config: {
        source_node_id,
        target_node_id,
        ...config,
      },
      position: 0,
      risk_level: "low",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(connection, { status: 201 });
}
