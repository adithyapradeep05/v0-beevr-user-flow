import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// GET /api/agents/[id]/runs/[runId] - Get run details
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string; runId: string }> }
) {
  const supabase = await createClient();
  const { id, runId } = await params;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: run, error } = await supabase
    .from("workflow_runs")
    .select("*")
    .eq("id", runId)
    .eq("agent_id", id)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!run) {
    return NextResponse.json({ error: "Run not found" }, { status: 404 });
  }

  return NextResponse.json(run);
}
