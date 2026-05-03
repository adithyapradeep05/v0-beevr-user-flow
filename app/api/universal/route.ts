import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// Universal API endpoint for querying Beevr brain and agents
// This provides a unified interface for external AI systems to access company knowledge

export async function POST(request: Request) {
  const supabase = await createClient();

  // Optional API key authentication for external access
  const apiKey = request.headers.get("x-api-key");
  if (apiKey) {
    const { data: keyData } = await supabase
      .from("api_keys")
      .select("*")
      .eq("key", apiKey)
      .single();

    if (!keyData) {
      return NextResponse.json({ error: "Invalid API key" }, { status: 401 });
    }
  } else {
    // Regular auth check
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const body = await request.json();
  const { action, query, agent_id, context, stream } = body;

  switch (action) {
    case "query_brain":
      return handleBrainQuery(query, context, stream);

    case "list_agents":
      return handleListAgents();

    case "run_agent":
      return handleRunAgent(agent_id, context);

    case "get_agent":
      return handleGetAgent(agent_id);

    default:
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }
}

async function handleBrainQuery(query: string, context: any, stream: boolean) {
  const supabase = await createClient();

  if (!query) {
    return NextResponse.json({ error: "Query is required" }, { status: 400 });
  }

  // Generate embedding for the query
  // Note: In production, call OpenAI API here
  // const embedding = await generateEmbedding(query);

  // For now, return a structured response
  // Vector search would be: supabase.rpc('match_documents', { query_embedding: embedding, match_threshold: 0.7, match_count: 5 })

  return NextResponse.json({
    answer: `This is a placeholder response. Connect RAG pipeline to enable brain queries. Query: ${query}`,
    sources: [],
    session_id: null,
  });
}

async function handleListAgents() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("current_workspace_id")
    .eq("id", user.id)
    .single();

  if (!profile?.current_workspace_id) {
    return NextResponse.json({ error: "No workspace found" }, { status: 400 });
  }

  const { data: agents } = await supabase
    .from("agents")
    .select("id, name, description, status, risk_level, config")
    .eq("workspace_id", profile.current_workspace_id)
    .eq("status", "active");

  return NextResponse.json({ agents: agents || [] });
}

async function handleGetAgent(agentId: string) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: agent } = await supabase
    .from("agents")
    .select("*, nodes:workflow_nodes(*)")
    .eq("id", agentId)
    .single();

  if (!agent) {
    return NextResponse.json({ error: "Agent not found" }, { status: 404 });
  }

  return NextResponse.json({ agent });
}

async function handleRunAgent(agentId: string, context: any) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Create a new run
  const { data: run, error } = await supabase
    .from("workflow_runs")
    .insert({
      agent_id: agentId,
      triggered_by: user.id,
      status: "running",
      input: context || {},
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    run_id: run.id,
    status: "running",
    message: "Agent execution started",
  });
}

export async function GET() {
  return NextResponse.json({
    name: "Beevr Universal API",
    version: "1.0.0",
    endpoints: {
      "POST /api/universal": "Execute actions (query_brain, list_agents, run_agent, get_agent)",
      "GET /api/universal/agents": "List all active agents",
      "GET /api/universal/health": "Health check",
    },
    actions: {
      query_brain: "Query the company brain with a question",
      list_agents: "List all active agents",
      run_agent: "Trigger an agent execution",
      get_agent: "Get agent details including workflow",
    },
  });
}
