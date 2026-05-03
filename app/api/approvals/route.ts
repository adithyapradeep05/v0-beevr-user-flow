import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// GET /api/approvals - List approvals for workspace
export async function GET(request: Request) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get user's workspace
  const { data: profile } = await supabase
    .from("profiles")
    .select("current_workspace_id")
    .eq("id", user.id)
    .single();

  if (!profile?.current_workspace_id) {
    return NextResponse.json({ error: "No workspace found" }, { status: 400 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status"); // pending, approved, rejected
  const sortBy = searchParams.get("sortBy") || "newest"; // newest, oldest, highest_risk

  let query = supabase
    .from("approvals")
    .select(`
      *,
      agent:agents!approvals_agent_id_fkey(id, name, description),
      requester:profiles!approvals_requested_by_fkey(id, first_name, last_name, avatar_url),
      reviewer:profiles!approvals_reviewed_by_fkey(id, first_name, last_name, avatar_url)
    `)
    .eq("workspace_id", profile.current_workspace_id);

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  // Sorting
  switch (sortBy) {
    case "oldest":
      query = query.order("created_at", { ascending: true });
      break;
    case "highest_risk":
      query = query.order("risk_level", { ascending: false });
      break;
    default: // newest
      query = query.order("created_at", { ascending: false });
  }

  const { data: approvals, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(approvals);
}

// POST /api/approvals - Create new approval request
export async function POST(request: Request) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get user's workspace
  const { data: profile } = await supabase
    .from("profiles")
    .select("current_workspace_id")
    .eq("id", user.id)
    .single();

  if (!profile?.current_workspace_id) {
    return NextResponse.json({ error: "No workspace found" }, { status: 400 });
  }

  const body = await request.json();
  const {
    agent_id,
    action_type,
    action_details,
    context,
    risk_level,
    estimated_impact,
    affected_resources,
  } = body;

  if (!agent_id || !action_type) {
    return NextResponse.json(
      { error: "Agent ID and action type are required" },
      { status: 400 }
    );
  }

  // Verify agent exists and belongs to workspace
  const { data: agent } = await supabase
    .from("agents")
    .select("id, name")
    .eq("id", agent_id)
    .eq("workspace_id", profile.current_workspace_id)
    .single();

  if (!agent) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }

  const { data: approval, error } = await supabase
    .from("approvals")
    .insert({
      workspace_id: profile.current_workspace_id,
      agent_id,
      requested_by: user.id,
      action_type,
      action_details: action_details || {},
      context: context || {},
      status: "pending",
      risk_level: risk_level || "medium",
      estimated_impact: estimated_impact || null,
      affected_resources: affected_resources || [],
    })
    .select(`
      *,
      agent:agents!approvals_agent_id_fkey(id, name, description),
      requester:profiles!approvals_requested_by_fkey(id, first_name, last_name, avatar_url)
    `)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(approval, { status: 201 });
}
