import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// GET /api/agents/[id]/nodes - List all nodes for an agent
// POST /api/agents/[id]/nodes - Create a new node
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

  const { data: nodes, error } = await supabase
    .from("workflow_nodes")
    .select("*")
    .eq("agent_id", id)
    .order("position", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(nodes);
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

  const body = await request.json();
  const { type, label, config, position, risk_level } = body;

  if (!type) {
    return NextResponse.json({ error: "Node type is required" }, { status: 400 });
  }

  const { data: node, error } = await supabase
    .from("workflow_nodes")
    .insert({
      agent_id: id,
      type,
      label: label || null,
      config: config || {},
      position: position || 0,
      risk_level: risk_level || "low",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(node, { status: 201 });
}
