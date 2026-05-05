import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  authenticateAccessKey,
  logAccessKeyAction,
  requireAccessKeyCapability,
  requireAccessKeyScope,
  SCOPES,
  type AccessKeyAuthContext,
} from "@/lib/access-key-auth";
import { buildContextString, generateEmbedding, type SearchResult } from "@/lib/rag";

type AuthContext =
  | {
      mode: "access_key";
      workspaceId: string;
      userId: null;
      accessKeyContext: AccessKeyAuthContext;
      supabase: AccessKeyAuthContext["supabase"];
    }
  | {
      mode: "session";
      workspaceId: string;
      userId: string;
      accessKeyContext: null;
      supabase: Awaited<ReturnType<typeof createClient>>;
    };

type UniversalRequest = {
  action?: "query_brain" | "list_agents" | "run_agent" | "get_agent" | "search_docs";
  query?: string;
  agent_id?: string;
  context?: Record<string, unknown>;
  limit?: number;
  threshold?: number;
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const auth = await resolveAuthContext(request);
    const body: UniversalRequest = await request.json();

    switch (body.action) {
      case "query_brain":
      case "search_docs":
        return handleBrainQuery(request, auth, body);
      case "list_agents":
        return handleListAgents(request, auth);
      case "run_agent":
        return handleRunAgent(request, auth, body.agent_id, body.context);
      case "get_agent":
        return handleGetAgent(request, auth, body.agent_id);
      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
  } catch (error) {
    return handleApiError(error);
  }
}

async function resolveAuthContext(request: Request): Promise<AuthContext> {
  const accessKeyContext = await authenticateAccessKey(request);

  if (accessKeyContext) {
    return {
      mode: "access_key",
      workspaceId: accessKeyContext.accessKey.workspaceId,
      userId: null,
      accessKeyContext,
      supabase: accessKeyContext.supabase,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw Object.assign(new Error("Unauthorized"), { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("current_workspace_id")
    .eq("id", user.id)
    .single();

  if (!profile?.current_workspace_id) {
    throw Object.assign(new Error("No workspace found"), { status: 400 });
  }

  return {
    mode: "session",
    workspaceId: profile.current_workspace_id,
    userId: user.id,
    accessKeyContext: null,
    supabase,
  };
}

async function handleBrainQuery(request: Request, auth: AuthContext, body: UniversalRequest) {
  if (!body.query || body.query.trim().length === 0) {
    return NextResponse.json({ error: "Query is required" }, { status: 400 });
  }

  if (auth.mode === "access_key") {
    requireAccessKeyCapability(auth.accessKeyContext, "read_docs");
    requireAccessKeyCapability(auth.accessKeyContext, "ask_brain");
    requireAccessKeyScope(auth.accessKeyContext, SCOPES.BRAIN_READ);
  }

  const limit = Math.min(Math.max(body.limit || 5, 1), 20);
  const threshold = typeof body.threshold === "number" ? body.threshold : 0.5;
  const queryEmbedding = await generateEmbedding(body.query);

  const { data, error } = await auth.supabase.rpc("match_documents", {
    query_embedding: queryEmbedding,
    match_workspace_id: auth.workspaceId,
    match_limit: limit,
    match_threshold: threshold,
  });

  if (error) {
    throw Object.assign(new Error(error.message), { status: 500 });
  }

  const results: SearchResult[] = data || [];
  const context = buildContextString(results);

  if (auth.mode === "access_key") {
    await logAccessKeyAction(auth.accessKeyContext, request, "query_brain", {
      query: body.query,
      results: results.length,
    });
  }

  return NextResponse.json({
    query: body.query,
    answer: context.length > 0 ? null : "No relevant documents found for your query.",
    context,
    sources: results.map((result) => ({
      id: result.id,
      title: result.title,
      content: result.content,
      similarity: result.similarity,
      fileType: result.file_type,
      link: `/dashboard/docs/${result.id}`,
    })),
    workspace_id: auth.workspaceId,
  });
}

async function handleListAgents(request: Request, auth: AuthContext) {
  if (auth.mode === "access_key") {
    requireAccessKeyScope(auth.accessKeyContext, SCOPES.AGENT_READ);
  }

  const { data: agents, error } = await auth.supabase
    .from("agents")
    .select("id, name, description, status, risk_level, config, created_at")
    .eq("workspace_id", auth.workspaceId)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (error) {
    throw Object.assign(new Error(error.message), { status: 500 });
  }

  if (auth.mode === "access_key") {
    await logAccessKeyAction(auth.accessKeyContext, request, "list_agents", {
      count: agents?.length || 0,
    });
  }

  return NextResponse.json({ agents: agents || [] });
}

async function handleGetAgent(request: Request, auth: AuthContext, agentId?: string) {
  if (!agentId) {
    return NextResponse.json({ error: "agent_id is required" }, { status: 400 });
  }

  if (auth.mode === "access_key") {
    requireAccessKeyScope(auth.accessKeyContext, SCOPES.AGENT_READ);
  }

  const { data: agent, error } = await auth.supabase
    .from("agents")
    .select("*, nodes:workflow_nodes(*)")
    .eq("id", agentId)
    .eq("workspace_id", auth.workspaceId)
    .single();

  if (error || !agent) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }

  if (auth.mode === "access_key") {
    await logAccessKeyAction(auth.accessKeyContext, request, "get_agent", { agent_id: agentId });
  }

  return NextResponse.json({ agent });
}

async function handleRunAgent(
  request: Request,
  auth: AuthContext,
  agentId?: string,
  context?: Record<string, unknown>
) {
  if (!agentId) {
    return NextResponse.json({ error: "agent_id is required" }, { status: 400 });
  }

  if (auth.mode === "access_key") {
    requireAccessKeyCapability(auth.accessKeyContext, "run_agents");
    requireAccessKeyScope(auth.accessKeyContext, SCOPES.AGENT_EXECUTE);
  }

  const { data: agent, error: agentError } = await auth.supabase
    .from("agents")
    .select("id, name, workspace_id, status")
    .eq("id", agentId)
    .eq("workspace_id", auth.workspaceId)
    .single();

  if (agentError || !agent) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }

  if (agent.status !== "active") {
    return NextResponse.json({ error: "Only active agents can be run" }, { status: 409 });
  }

  const runContext = {
    ...(context || {}),
    triggered_via: auth.mode,
    access_key_id: auth.mode === "access_key" ? auth.accessKeyContext.accessKey.id : null,
  };

  const { data: run, error } = await auth.supabase
    .from("workflow_runs")
    .insert({
      agent_id: agentId,
      triggered_by: auth.userId,
      status: "running",
      input: context || {},
      context: runContext,
    })
    .select()
    .single();

  if (error) {
    throw Object.assign(new Error(error.message), { status: 500 });
  }

  if (auth.mode === "access_key") {
    await logAccessKeyAction(auth.accessKeyContext, request, "run_agent", {
      agent_id: agentId,
      run_id: run.id,
    });
  }

  return NextResponse.json({
    run_id: run.id,
    status: "running",
    message: "Agent execution started",
  });
}

function handleApiError(error: unknown) {
  const status = typeof error === "object" && error && "status" in error
    ? Number((error as { status: unknown }).status)
    : 500;

  return NextResponse.json(
    { error: error instanceof Error ? error.message : "Internal server error" },
    { status: Number.isFinite(status) ? status : 500 }
  );
}

export async function GET() {
  return NextResponse.json({
    name: "Beevr Universal API",
    version: "1.0.0",
    auth: {
      header: "Authorization: Bearer <Workspace Access Key>",
      alternateHeader: "x-api-key: <Workspace Access Key>",
    },
    endpoints: {
      "POST /api/universal": "Execute actions for workspace brain and approved agents",
      "GET /api/universal/agents": "List active agents for the authenticated workspace",
      "GET /api/universal/health": "Health check",
      "GET /api/universal/mcp": "MCP-style tool manifest for external builders",
      "POST /api/universal/mcp": "MCP-style tool call endpoint",
    },
    actions: {
      query_brain: "Search workspace docs and return source-backed context",
      search_docs: "Alias for query_brain",
      list_agents: "List active agents",
      run_agent: "Trigger an approved active agent execution",
      get_agent: "Get agent details including workflow nodes",
    },
  });
}
