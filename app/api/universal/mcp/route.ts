import { NextResponse } from "next/server";
import {
  authenticateAccessKey,
  logAccessKeyAction,
  requireAccessKeyCapability,
  requireAccessKeyScope,
  SCOPES,
  type AccessKeyAuthContext,
} from "@/lib/access-key-auth";
import { buildContextString, generateEmbedding, type SearchResult } from "@/lib/rag";

type McpRequest = {
  id?: string | number | null;
  method?: string;
  params?: {
    name?: string;
    arguments?: Record<string, unknown>;
  };
  tool?: string;
  arguments?: Record<string, unknown>;
};

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const tools = [
  {
    name: "beevr.query_brain",
    description: "Search approved workspace docs and return source-backed context.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Question or search query." },
        limit: { type: "number", description: "Maximum sources to return.", default: 5 },
      },
      required: ["query"],
    },
  },
  {
    name: "beevr.list_agents",
    description: "List active approved agents in the workspace.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "beevr.run_agent",
    description: "Run an already-approved active agent.",
    inputSchema: {
      type: "object",
      properties: {
        agent_id: { type: "string", description: "Agent ID to run." },
        input: { type: "object", description: "Agent input payload." },
      },
      required: ["agent_id"],
    },
  },
];

export async function GET(request: Request) {
  try {
    const context = await requireAccessKey(request);

    await logAccessKeyAction(context, request, "mcp_manifest", {
      tools: tools.map((tool) => tool.name),
    });

    return NextResponse.json({
      protocolVersion: "2024-11-05",
      serverInfo: {
        name: "Beevr Workspace Access",
        version: "1.0.0",
      },
      instructions:
        "Use Workspace Access Keys for approved workspace knowledge, sandbox builds, approved agent runs, and approval submission. Risky live actions require explicit Beevr approval.",
      capabilities: {
        tools: {},
        resources: {},
        prompts: {},
      },
      tools,
    });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(request: Request) {
  let payload: McpRequest = {};

  try {
    const context = await requireAccessKey(request);
    payload = await request.json();
    const method = payload.method || (payload.tool ? "tools/call" : undefined);

    switch (method) {
      case "initialize":
        return mcpResponse(payload.id, {
          protocolVersion: "2024-11-05",
          serverInfo: { name: "Beevr Workspace Access", version: "1.0.0" },
          capabilities: { tools: {}, resources: {}, prompts: {} },
        });
      case "tools/list":
        return mcpResponse(payload.id, { tools });
      case "resources/list":
        return mcpResponse(payload.id, {
          resources: [
            {
              uri: `beevr://workspace/${context.accessKey.workspaceId}/docs`,
              name: "Workspace docs",
              description: "Approved docs available to this Workspace Access Key.",
              mimeType: "application/json",
            },
          ],
        });
      case "prompts/list":
        return mcpResponse(payload.id, {
          prompts: [
            {
              name: "beevr-safe-builder",
              description: "Instructions for coding agents using Beevr safely.",
              arguments: [],
            },
          ],
        });
      case "prompts/get":
        return mcpResponse(payload.id, {
          description: "Instructions for coding agents using Beevr safely.",
          messages: [
            {
              role: "user",
              content: {
                type: "text",
                text: "Use Beevr for approved workspace context. Build and test in sandbox. Submit risky actions, tool installs, external sends, and agent activation for approval before acting.",
              },
            },
          ],
        });
      case "tools/call":
        return mcpResponse(payload.id, await callTool(request, context, payload));
      default:
        return mcpError(payload.id, -32601, `Unknown MCP method: ${method || "missing"}`);
    }
  } catch (error) {
    const status = typeof error === "object" && error && "status" in error
      ? Number((error as { status: unknown }).status)
      : 500;

    if (payload.id !== undefined) {
      return mcpError(
        payload.id,
        status === 401 || status === 403 ? -32001 : -32603,
        error instanceof Error ? error.message : "MCP request failed",
        status
      );
    }

    return handleError(error);
  }
}

async function requireAccessKey(request: Request): Promise<AccessKeyAuthContext> {
  const context = await authenticateAccessKey(request);
  if (!context) {
    throw Object.assign(new Error("Workspace Access Key required"), { status: 401 });
  }
  return context;
}

async function callTool(request: Request, context: AccessKeyAuthContext, payload: McpRequest) {
  const name = payload.params?.name || payload.tool;
  const args = payload.params?.arguments || payload.arguments || {};

  switch (name) {
    case "beevr.query_brain":
      return queryBrain(request, context, args);
    case "beevr.list_agents":
      return listAgents(request, context);
    case "beevr.run_agent":
      return runAgent(request, context, args);
    default:
      throw Object.assign(new Error(`Unknown tool: ${name || "missing"}`), { status: 404 });
  }
}

async function queryBrain(
  request: Request,
  context: AccessKeyAuthContext,
  args: Record<string, unknown>
) {
  requireAccessKeyCapability(context, "read_docs");
  requireAccessKeyCapability(context, "ask_brain");
  requireAccessKeyScope(context, SCOPES.BRAIN_READ);

  const query = typeof args.query === "string" ? args.query : "";
  if (!query.trim()) {
    throw Object.assign(new Error("query is required"), { status: 400 });
  }

  const limit = typeof args.limit === "number" ? Math.min(Math.max(args.limit, 1), 20) : 5;
  const queryEmbedding = await generateEmbedding(query);
  const { data, error } = await context.supabase.rpc("match_documents", {
    query_embedding: queryEmbedding,
    match_workspace_id: context.accessKey.workspaceId,
    match_limit: limit,
    match_threshold: 0.5,
  });

  if (error) {
    throw Object.assign(new Error(error.message), { status: 500 });
  }

  const results: SearchResult[] = data || [];
  await logAccessKeyAction(context, request, "mcp_tool_call", {
    tool: "beevr.query_brain",
    query,
    results: results.length,
  });

  return {
    content: [
      {
        type: "text",
        text: buildContextString(results) || "No relevant documents found.",
      },
    ],
    structuredContent: {
      query,
      sources: results.map((result) => ({
        id: result.id,
        title: result.title,
        content: result.content,
        similarity: result.similarity,
        link: `/dashboard/docs/${result.id}`,
      })),
    },
  };
}

async function listAgents(request: Request, context: AccessKeyAuthContext) {
  requireAccessKeyScope(context, SCOPES.AGENT_READ);

  const { data, error } = await context.supabase
    .from("agents")
    .select("id, name, description, status, risk_level, created_at")
    .eq("workspace_id", context.accessKey.workspaceId)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  if (error) {
    throw Object.assign(new Error(error.message), { status: 500 });
  }

  await logAccessKeyAction(context, request, "mcp_tool_call", {
    tool: "beevr.list_agents",
    count: data?.length || 0,
  });

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(data || [], null, 2),
      },
    ],
    structuredContent: { agents: data || [] },
  };
}

async function runAgent(
  request: Request,
  context: AccessKeyAuthContext,
  args: Record<string, unknown>
) {
  requireAccessKeyCapability(context, "run_agents");
  requireAccessKeyScope(context, SCOPES.AGENT_EXECUTE);

  const agentId = typeof args.agent_id === "string" ? args.agent_id : "";
  if (!agentId) {
    throw Object.assign(new Error("agent_id is required"), { status: 400 });
  }

  const { data: agent, error: agentError } = await context.supabase
    .from("agents")
    .select("id, status")
    .eq("id", agentId)
    .eq("workspace_id", context.accessKey.workspaceId)
    .single();

  if (agentError || !agent) {
    throw Object.assign(new Error("Agent not found"), { status: 404 });
  }

  if (agent.status !== "active") {
    throw Object.assign(new Error("Only active agents can be run"), { status: 409 });
  }

  const { data: run, error } = await context.supabase
    .from("workflow_runs")
    .insert({
      agent_id: agentId,
      status: "running",
      input: args.input || {},
      context: {
        triggered_via: "mcp",
        access_key_id: context.accessKey.id,
      },
    })
    .select()
    .single();

  if (error) {
    throw Object.assign(new Error(error.message), { status: 500 });
  }

  await logAccessKeyAction(context, request, "mcp_tool_call", {
    tool: "beevr.run_agent",
    agent_id: agentId,
    run_id: run.id,
  });

  return {
    content: [
      {
        type: "text",
        text: `Started agent run ${run.id}.`,
      },
    ],
    structuredContent: {
      run_id: run.id,
      status: "running",
    },
  };
}

function mcpResponse(id: McpRequest["id"], result: unknown) {
  if (id === undefined) {
    return NextResponse.json(result);
  }

  return NextResponse.json({
    jsonrpc: "2.0",
    id,
    result,
  });
}

function mcpError(id: McpRequest["id"], code: number, message: string, status = 400) {
  return NextResponse.json(
    {
      jsonrpc: "2.0",
      id: id ?? null,
      error: { code, message },
    },
    { status }
  );
}

function handleError(error: unknown) {
  const status = typeof error === "object" && error && "status" in error
    ? Number((error as { status: unknown }).status)
    : 500;

  return NextResponse.json(
    { error: error instanceof Error ? error.message : "Request failed" },
    { status: Number.isFinite(status) ? status : 500 }
  );
}
