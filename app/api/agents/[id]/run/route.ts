import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

type WorkflowNode = {
  id: string;
  type: string;
  name?: string | null;
  position?: number | null;
  config?: Record<string, any> | null;
  requires_approval?: boolean | null;
};

async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const text = await request.text();
    return text ? JSON.parse(text) : {};
  } catch {
    return {};
  }
}

function isMissingSchemaError(error: { code?: string; message?: string; details?: string } | null | undefined): boolean {
  if (!error) return false;
  const text = `${error.message ?? ""} ${error.details ?? ""}`.toLowerCase();
  return (
    error.code === "42P01" ||
    error.code === "PGRST205" ||
    text.includes("does not exist") ||
    text.includes("schema cache")
  );
}

// POST /api/agents/[id]/run - Execute an agent
// GET /api/agents/[id]/runs - List all runs for an agent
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

  const { data: runs, error } = await supabase
    .from("workflow_runs")
    .select("*")
    .eq("agent_id", id)
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingSchemaError(error)) {
      return NextResponse.json([]);
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(runs);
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

  // Get user's workspace
  const { data: profile } = await supabase
    .from("profiles")
    .select("current_workspace_id")
    .eq("id", user.id)
    .single();

  if (!profile?.current_workspace_id) {
    return NextResponse.json({ error: "No workspace found" }, { status: 400 });
  }

  // Get agent with nodes
  const { data: agent, error: agentError } = await supabase
    .from("agents")
    .select("*, nodes:workflow_nodes(*)")
    .eq("id", id)
    .single();

  if (agentError || !agent) {
    if (isMissingSchemaError(agentError)) {
      return NextResponse.json(
        { error: "Agents are not available because the agents table is missing.", code: "agents_schema_missing" },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }

  const body = await readJsonBody(request);
  const { input, context } = body;

  // Create a new run record
  const { data: run, error: runError } = await supabase
    .from("workflow_runs")
    .insert({
      agent_id: id,
      triggered_by: user.id,
      status: "running",
      input: input || {},
      context: context || {},
    })
    .select()
    .single();

  if (runError) {
    if (isMissingSchemaError(runError)) {
      return NextResponse.json(
        { error: "Agent runs are not available because the workflow_runs table is missing.", code: "runs_schema_missing" },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: runError.message }, { status: 500 });
  }

  // Execute nodes in order
  const nodes = ((agent.nodes || []) as WorkflowNode[]).sort(
    (a: WorkflowNode, b: WorkflowNode) => (a.position ?? 0) - (b.position ?? 0)
  );
  const logs = [];
  let result = {};
  let approvalRequired = false;
  let approvalId = null;

  try {
    for (const node of nodes) {
      // Check if node requires approval
      const nodeConfig = node.config || {};
      const requiresApproval = nodeConfig.risk_level === "approval" ||
        node.type === "action" ||
        node.requires_approval === true;

      if (requiresApproval) {
        // Create approval request instead of executing
        const { data: approval, error: approvalError } = await supabase
          .from("approvals")
          .insert({
            workspace_id: profile.current_workspace_id,
            agent_id: id,
            requested_by: user.id,
            action_type: node.type || "action",
            action_details: {
              node_id: node.id,
              node_type: node.type,
              node_name: node.name || node.type,
              ...nodeConfig.action_details,
            },
            context: {
              run_id: run.id,
              node_config: nodeConfig,
              input,
              previous_result: result,
            },
            status: "pending",
            risk_level: nodeConfig.risk_level || "medium",
            estimated_impact: nodeConfig.estimated_impact || null,
            affected_resources: nodeConfig.affected_resources || [],
          })
          .select()
          .single();

        if (approvalError) {
          throw new Error(`Failed to create approval: ${approvalError.message}`);
        }

        logs.push({
          node_id: node.id,
          node_type: node.type,
          status: "pending_approval",
          approval_id: approval.id,
          executed_at: new Date().toISOString(),
        });

        approvalRequired = true;
        approvalId = approval.id;

        // Update run status
        await supabase
          .from("workflow_runs")
          .update({
            status: "pending_approval",
            logs,
          })
          .eq("id", run.id);

        return NextResponse.json({
          run_id: run.id,
          status: "pending_approval",
          approval_id: approval.id,
          message: "This action requires approval before execution",
          logs,
        });
      }

      // Execute node without approval
      const nodeResult = await executeNode(node, { input, context, previousResult: result });
      logs.push({
        node_id: node.id,
        node_type: node.type,
        status: "success",
        result: nodeResult,
        executed_at: new Date().toISOString(),
      });
      result = { ...result, [node.type]: nodeResult };
    }

    // Update run as completed
    await supabase
      .from("workflow_runs")
      .update({
        status: "completed",
        result,
        logs,
        completed_at: new Date().toISOString(),
      })
      .eq("id", run.id);

    return NextResponse.json({ run_id: run.id, status: "completed", result, logs });

  } catch (error) {
    // Update run as failed
    await supabase
      .from("workflow_runs")
      .update({
        status: "failed",
        logs,
        error: error instanceof Error ? error.message : "Execution failed",
        completed_at: new Date().toISOString(),
      })
      .eq("id", run.id);

    return NextResponse.json({
      run_id: run.id,
      status: "failed",
      error: error instanceof Error ? error.message : "Execution failed"
    }, { status: 500 });
  }
}

// Placeholder node executor
async function executeNode(node: WorkflowNode, context: Record<string, unknown>) {
  switch (node.type) {
    case "trigger":
      return { triggered: true };
    case "query":
      return { results: [], context_used: [] };
    case "reasoning":
      return { reasoning: "", suggestions: [] };
    case "condition":
      return { passed: true };
    case "action":
      return { action: "executed", result: {} };
    case "approval":
      return { approval_id: null, status: "pending" };
    case "end":
      return { completed: true };
    default:
      return { executed: true };
  }
}
