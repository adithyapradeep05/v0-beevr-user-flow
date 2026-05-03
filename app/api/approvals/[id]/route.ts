import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// GET /api/approvals/[id] - Get approval details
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

  const { data: approval, error } = await supabase
    .from("approvals")
    .select(`
      *,
      agent:agents!approvals_agent_id_fkey(id, name, description),
      requester:profiles!approvals_requested_by_fkey(id, first_name, last_name, avatar_url),
      reviewer:profiles!approvals_reviewed_by_fkey(id, first_name, last_name, avatar_url)
    `)
    .eq("id", id)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!approval) {
    return NextResponse.json({ error: "Approval not found" }, { status: 404 });
  }

  return NextResponse.json(approval);
}

// PUT /api/approvals/[id] - Update approval (approve/reject)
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
  const { status, comment } = body;

  if (!status || !["approved", "rejected", "pending"].includes(status)) {
    return NextResponse.json(
      { error: "Valid status is required (approved, rejected, pending)" },
      { status: 400 }
    );
  }

  const updateData: Record<string, unknown> = {
    status,
    reviewed_by: user.id,
    reviewed_at: new Date().toISOString(),
  };

  if (comment) {
    updateData.review_comment = comment;
  }

  const { data: approval, error } = await supabase
    .from("approvals")
    .update(updateData)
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

  if (!approval) {
    return NextResponse.json({ error: "Approval not found" }, { status: 404 });
  }

  return NextResponse.json(approval);
}

// DELETE /api/approvals/[id] - Cancel approval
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

  // Get the approval first to check ownership
  const { data: existingApproval } = await supabase
    .from("approvals")
    .select("requested_by, status")
    .eq("id", id)
    .single();

  if (!existingApproval) {
    return NextResponse.json({ error: "Approval not found" }, { status: 404 });
  }

  // Only the requester can cancel their own pending approval
  if (existingApproval.requested_by !== user.id) {
    return NextResponse.json(
      { error: "Only the requester can cancel this approval" },
      { status: 403 }
    );
  }

  if (existingApproval.status !== "pending") {
    return NextResponse.json(
      { error: "Only pending approvals can be cancelled" },
      { status: 400 }
    );
  }

  const { error } = await supabase.from("approvals").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
