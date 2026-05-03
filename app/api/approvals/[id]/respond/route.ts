import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// POST /api/approvals/[id]/respond - Approve or reject with optional comment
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

  // Get user's workspace
  const { data: profile } = await supabase
    .from("profiles")
    .select("current_workspace_id")
    .eq("id", user.id)
    .single();

  if (!profile?.current_workspace_id) {
    return NextResponse.json({ error: "No workspace found" }, { status: 400 });
  }

  // Verify approval exists and belongs to workspace
  const { data: existingApproval } = await supabase
    .from("approvals")
    .select("*")
    .eq("id", id)
    .eq("workspace_id", profile.current_workspace_id)
    .single();

  if (!existingApproval) {
    return NextResponse.json({ error: "Approval not found" }, { status: 404 });
  }

  if (existingApproval.status !== "pending") {
    return NextResponse.json(
      { error: "This approval has already been processed" },
      { status: 400 }
    );
  }

  const body = await request.json();
  const { action, comment } = body;

  if (!action || !["approve", "reject"].includes(action)) {
    return NextResponse.json(
      { error: "Action must be 'approve' or 'reject'" },
      { status: 400 }
    );
  }

  const newStatus = action === "approve" ? "approved" : "rejected";

  const { data: approval, error } = await supabase
    .from("approvals")
    .update({
      status: newStatus,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      review_comment: comment || null,
    })
    .eq("id", id)
    .select(`
      *,
      agent:agents!approvals_agent_id_fkey(id, name, description),
      requester:profiles!approvals_requested_by_fkey(id, first_name, last_name, avatar_url),
      reviewer:profiles!approvals_reviewed_by_fkey(id, first_name, last_name, avatar_url)
    `)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(approval);
}
