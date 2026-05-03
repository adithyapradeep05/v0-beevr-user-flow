import { createClient } from "@/lib/supabase/server";
import { getMiniMaxAI, generateAgentPlan } from "@/lib/minimax";
import {
  executeReasoningStep,
  createAgentSession,
  classifyContent,
  detectThemes,
  summarizeContent,
  extractEntities,
} from "@/lib/opencode";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { prompt, context } = body;

  if (!prompt) {
    return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
  }

  try {
    // Use OpenCode SDK for advanced agent planning
    let plan;
    let opencodeUsed = false;

    try {
      // First, analyze the prompt using OpenCode for intelligent planning
      const reasoningResult = await executeReasoningStep(
        {
          input: { prompt, context },
          previousResult: {},
        },
        `Analyze this agent request and create a detailed plan:

Request: ${prompt}

${context?.teamSpace ? `Team Space: ${context.teamSpace}` : ""}
${context?.dataAccess ? `Data Access: ${context.dataAccess}` : ""}
${context?.riskMode ? `Risk Mode: ${context.riskMode}` : ""}

Based on the request, determine:
1. What data sources are needed (email, slack, docs, drive, etc.)
2. What actions should the agent take (read, write, notify, etc.)
3. What is the optimal trigger (schedule, event, manual)
4. What is the risk level (green=read-only, yellow=internal actions, orange=external with approval, red=no restrictions)
5. Create a name, description, and step-by-step workflow

Return your analysis as a structured plan with:
- name: Short agent name (max 50 chars)
- description: What the agent does
- steps: Array of workflow steps (3-8 steps)
- trigger: { type: "schedule"|"event"|"manual", schedule: "cron description" }
- dataSources: ["gmail", "slack", "drive", "notion", "docs", etc.]
- riskLevel: "green"|"yellow"|"orange"|"red"
- nodeTypes: Array of node types for the visual canvas
- estimatedImpact: Brief description of impact`
      );

      if (reasoningResult && reasoningResult.result) {
        const parsed = typeof reasoningResult.result === 'string'
          ? JSON.parse(reasoningResult.result)
          : reasoningResult.result;

        // Ensure we have required fields
        plan = {
          name: parsed.name || `Agent: ${prompt.substring(0, 30)}`,
          description: parsed.description || prompt,
          steps: parsed.steps || ["Analyze request", "Process information", "Generate output"],
          trigger: parsed.trigger || { type: "schedule", schedule: "Daily at 9 AM" },
          dataSources: parsed.dataSources || ["docs"],
          riskLevel: parsed.riskLevel || "yellow",
          nodeTypes: parsed.nodeTypes || ["trigger", "query", "reasoning", "action", "end"],
          estimatedImpact: parsed.estimatedImpact || "Medium",
        };
        opencodeUsed = true;
      }
    } catch (opencodeError) {
      console.error("OpenCode planning error:", opencodeError);
      // Fall through to MiniMax fallback
    }

    // Fallback to MiniMax if OpenCode failed
    if (!plan) {
      try {
        plan = await generateAgentPlan(prompt);
      } catch (aiError) {
        console.error("MiniMax AI error:", aiError);
        // Final fallback to simple plan
        plan = {
          name: `Agent: ${prompt.substring(0, 30)}`,
          description: prompt,
          steps: [
            "Analyze incoming request",
            "Process information",
            "Generate response",
            "Notify relevant parties",
          ],
          trigger: { type: "schedule", schedule: "Daily at 9 AM" },
          dataSources: ["docs"],
          riskLevel: "yellow",
          nodeTypes: ["trigger", "query", "reasoning", "action", "end"],
        };
      }
    }

    return NextResponse.json({
      plan,
      aiProvider: opencodeUsed ? "opencode" : "minimax"
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate plan" },
      { status: 500 }
    );
  }
}
