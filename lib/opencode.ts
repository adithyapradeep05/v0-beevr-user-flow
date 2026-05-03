/**
 * OpenCode SDK integration for Beevr
 * API Documentation: https://opencode.ai/docs/sdk/
 *
 * This module provides OpenCode capabilities for Beevr agents,
 * including session management, file operations, and AI-powered reasoning.
 */

import { createOpencodeClient, createOpencode } from "@opencode-ai/sdk";

const OPENCODE_BASE_URL = process.env.OPENCODE_BASE_URL || "http://localhost:4096";

interface OpenCodeConfig {
  baseUrl?: string;
  apiKey?: string;
}

interface SessionResult {
  sessionId: string;
  messages: Array<{
    role: "user" | "assistant";
    content: string;
  }>;
  summary?: string;
}

interface ToolCall {
  tool: string;
  input: Record<string, any>;
}

interface AgentExecutionContext {
  input: Record<string, any>;
  previousResult: Record<string, any>;
  sessionId?: string;
}

// Singleton client instance
let opencodeClient: ReturnType<typeof createOpencodeClient> | null = null;
let opencodeInstance: Awaited<ReturnType<typeof createOpencode>> | null = null;

export async function getOpenCodeClient(config: OpenCodeConfig = {}): Promise<ReturnType<typeof createOpencodeClient>> {
  if (!opencodeClient) {
    const baseUrl = config.baseUrl || OPENCODE_BASE_URL;
    opencodeClient = createOpencodeClient({ baseUrl });
  }
  return opencodeClient;
}

export async function initializeOpenCode(): Promise<Awaited<ReturnType<typeof createOpencode>>> {
  if (!opencodeInstance) {
    opencodeInstance = await createOpencode();
  }
  return opencodeInstance;
}

/**
 * Create a new OpenCode session for agent reasoning
 */
export async function createAgentSession(
  prompt: string,
  context?: Record<string, any>
): Promise<SessionResult> {
  try {
    const client = await getOpenCodeClient();
    const created = await client.session.create({
      body: {
        title: prompt.slice(0, 80) || "Beevr agent session",
      }
    });

    if (created.error || !created.data) {
      throw new Error(created.error ? JSON.stringify(created.error) : "Failed to create OpenCode session");
    }

    const sessionId = created.data.id;

    await client.session.prompt({
      path: { id: sessionId },
      body: {
        system: context?.systemPrompt || "You are Beevr, an AI agent that helps teams automate workflows.",
        parts: [{ type: "text", text: prompt }],
      },
    });

    return {
      sessionId,
      messages: [{ role: "user" as const, content: prompt }],
    };
  } catch (error) {
    console.error("Failed to create OpenCode session:", error);
    throw error;
  }
}

/**
 * Send a prompt to an existing OpenCode session
 */
export async function promptSession(
  sessionId: string,
  prompt: string
): Promise<{ content: string; sessionId: string }> {
  const client = await getOpenCodeClient();

  const response = await client.session.prompt({
    path: { id: sessionId },
    body: {
      parts: [{ type: "text", text: prompt }],
    }
  });

  return {
    content: response.error
      ? JSON.stringify(response.error)
      : response.data
        ? JSON.stringify(response.data)
        : "",
    sessionId,
  };
}

/**
 * Execute an agent reasoning step using OpenCode
 */
export async function executeReasoningStep(
  context: AgentExecutionContext,
  reasoningPrompt: string
): Promise<{ result: any; sessionId?: string }> {
  try {
    let sessionId = context.sessionId;

    if (!sessionId) {
      const session = await createAgentSession(reasoningPrompt, {
        systemPrompt: `You are a reasoning agent. Analyze the input and provide structured output.

Input: ${JSON.stringify(context.input)}
Previous result: ${JSON.stringify(context.previousResult)}

Respond with JSON containing your reasoning and suggested actions.`,
      });
      sessionId = session.sessionId;
      return { result: session, sessionId };
    }

    const response = await promptSession(sessionId, reasoningPrompt);
    return { result: response, sessionId };
  } catch (error) {
    console.error("OpenCode reasoning error:", error);
    return {
      result: {
        reasoning: "OpenCode session failed",
        suggestions: [],
        error: error instanceof Error ? error.message : "Unknown error"
      },
      sessionId: context.sessionId,
    };
  }
}

/**
 * Classify content using OpenCode AI
 */
export async function classifyContent(
  content: string,
  categories: string[],
  context?: string
): Promise<{ category: string; confidence: number }> {
  const session = await createAgentSession(
    `Classify the following content into one of these categories: ${categories.join(", ")}.

Content to classify:
${content}

${context ? `\nContext: ${context}` : ""}

Respond with JSON: { "category": "selected category", "confidence": 0.0-1.0, "reasoning": "brief explanation" }`,
    { systemPrompt: "You are a classification agent. Output valid JSON only." }
  );

  try {
    const response = await promptSession(session.sessionId, "Return your classification now.");
    const parsed = JSON.parse(response.content);
    return {
      category: parsed.category || categories[0],
      confidence: parsed.confidence || 0.5,
    };
  } catch {
    return { category: categories[0], confidence: 0.5 };
  }
}

/**
 * Extract entities from text using OpenCode
 */
export async function extractEntities(
  text: string,
  entityTypes: string[]
): Promise<Array<{ type: string; value: string; confidence: number }>> {
  const session = await createAgentSession(
    `Extract entities from the following text. Find ${entityTypes.join(", ")}.

Text:
${text}

Respond with JSON array: [{ "type": "entity type", "value": "extracted value", "confidence": 0.0-1.0 }]`,
    { systemPrompt: "You are an entity extraction agent. Output valid JSON array only." }
  );

  try {
    const response = await promptSession(session.sessionId, "Return extracted entities now.");
    return JSON.parse(response.content);
  } catch {
    return [];
  }
}

/**
 * Summarize content using OpenCode
 */
export async function summarizeContent(
  content: string,
  maxLength?: number
): Promise<string> {
  const session = await createAgentSession(
    `Summarize the following content${maxLength ? ` in approximately ${maxLength} characters` : ""}.

Content:
${content}

Respond with a clear, concise summary.`,
    { systemPrompt: "You are a summarization agent." }
  );

  try {
    const response = await promptSession(session.sessionId, "Return summary now.");
    return response.content;
  } catch {
    return content.substring(0, maxLength || 500);
  }
}

/**
 * Detect patterns or themes in content
 */
export async function detectThemes(
  content: string[],
  options?: { maxThemes?: number; minConfidence?: number }
): Promise<Array<{ theme: string; count: number; confidence: number }>> {
  const session = await createAgentSession(
    `Analyze the following items and detect common themes or patterns.

Items:
${content.map((c, i) => `[${i + 1}] ${c}`).join("\n")}

${options?.maxThemes ? `Find up to ${options.maxThemes} themes.` : ""}

Respond with JSON array: [{ "theme": "theme name", "count": number, "confidence": 0.0-1.0, "examples": ["example1", "example2"] }]`,
    { systemPrompt: "You are a theme detection agent. Output valid JSON array only." }
  );

  try {
    const response = await promptSession(session.sessionId, "Return themes now.");
    return JSON.parse(response.content);
  } catch {
    return [];
  }
}

/**
 * Score and evaluate content based on criteria
 */
export async function scoreContent(
  content: string,
  criteria: string[]
): Promise<{ totalScore: number; breakdown: Record<string, number> }> {
  const session = await createAgentSession(
    `Evaluate the following content against these criteria: ${criteria.join(", ")}.

Content:
${content}

Respond with JSON: { "totalScore": 0-100, "breakdown": { "criterion": score 0-100 } }`,
    { systemPrompt: "You are an evaluation agent. Output valid JSON only." }
  );

  try {
    const response = await promptSession(session.sessionId, "Return evaluation now.");
    return JSON.parse(response.content);
  } catch {
    return { totalScore: 50, breakdown: {} };
  }
}

/**
 * Generate action items from content
 */
export async function extractActionItems(
  content: string
): Promise<Array<{ action: string; priority: "high" | "medium" | "low"; assignee?: string }>> {
  const session = await createAgentSession(
    `Extract action items from the following content.

Content:
${content}

Respond with JSON array: [{ "action": "description", "priority": "high|medium|low", "assignee": "person if mentioned" }]`,
    { systemPrompt: "You are an action item extraction agent. Output valid JSON array only." }
  );

  try {
    const response = await promptSession(session.sessionId, "Return action items now.");
    return JSON.parse(response.content);
  } catch {
    return [];
  }
}

/**
 * Check if content matches certain conditions
 */
export async function evaluateCondition(
  condition: string,
  content: Record<string, any>
): Promise<{ passed: boolean; reasoning: string }> {
  const session = await createAgentSession(
    `Evaluate whether the condition "${condition}" is satisfied by the content.

Content:
${JSON.stringify(content, null, 2)}

Respond with JSON: { "passed": true/false, "reasoning": "brief explanation" }`,
    { systemPrompt: "You are a condition evaluation agent. Output valid JSON only." }
  );

  try {
    const response = await promptSession(session.sessionId, "Return evaluation now.");
    return JSON.parse(response.content);
  } catch {
    return { passed: false, reasoning: "Evaluation failed" };
  }
}

/**
 * Abort a running OpenCode session
 */
export async function abortSession(sessionId: string): Promise<void> {
  const client = await getOpenCodeClient();
  await client.session.abort({ path: { id: sessionId } });
}

/**
 * Get session messages
 */
export async function getSessionMessages(
  sessionId: string
): Promise<Array<{ role: "user" | "assistant"; content: string }>> {
  const client = await getOpenCodeClient();
  const response = await client.session.messages({ path: { id: sessionId } });
  if (response.error || !response.data) return [];

  return response.data.map((message) => ({
    role: message.info.role === "assistant" ? "assistant" : "user",
    content: message.parts
      .map((part: any) => ("text" in part ? part.text : ""))
      .filter(Boolean)
      .join("\n"),
  }));
}

/**
 * Summarize a session
 */
export async function summarizeSession(sessionId: string): Promise<string> {
  const client = await getOpenCodeClient();
  const summary = await client.session.summarize({
    path: { id: sessionId },
    body: {
      providerID: "openai",
      modelID: "gpt-4o-mini",
    },
  });
  return summary.error ? JSON.stringify(summary.error) : JSON.stringify(summary.data);
}
