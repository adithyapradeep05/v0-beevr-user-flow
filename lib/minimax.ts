/**
 * MiniMax AI SDK wrapper for Beevr
 * API Documentation: https://www.minimaxi.com/document/Introduction
 */

const MINIMAX_API_URL = "https://api.minimax.chat/v1";
const MINIMAX_GROUP_ID = process.env.MINIMAX_GROUP_ID;

interface MiniMaxConfig {
  apiKey: string;
  groupId?: string;
}

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

interface ChatResponse {
  id: string;
  choices: {
    index: number;
    message: ChatMessage;
    finish_reason: string;
  }[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

interface EmbeddingResponse {
  data: {
    embedding: number[];
  }[];
  usage: {
    prompt_tokens: number;
    total_tokens: number;
  };
}

export class MiniMaxAI {
  private apiKey: string;
  private groupId: string;

  constructor(config: MiniMaxConfig) {
    this.apiKey = config.apiKey;
    this.groupId = config.groupId || MINIMAX_GROUP_ID || "";
  }

  /**
   * Chat completions - text generation
   * Model: abyss-i-chat
   */
  async chat(messages: ChatMessage[], options: {
    model?: string;
    temperature?: number;
    max_tokens?: number;
    stream?: boolean;
  } = {}): Promise<ChatResponse> {
    const {
      model = "abyss-i-chat",
      temperature = 0.7,
      max_tokens = 2048,
    } = options;

    const response = await fetch(`${MINIMAX_API_URL}/text/chatcompletion_pro`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        tokens_to_generate: max_tokens,
        temperature,
        bot_setting: messages
          .filter(m => m.role === "system")
          .map(m => ({
            bot_name: "Beevr",
            content: m.content,
          })),
        messages: messages.filter(m => m.role !== "system"),
      }),
    });

    if (!response.ok) {
      throw new Error(`MiniMax API error: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Text completion - simpler generation
   */
  async complete(prompt: string, options: {
    model?: string;
    temperature?: number;
    max_tokens?: number;
  } = {}): Promise<{ text: string }> {
    const {
      model = "abyss-i-chat",
      temperature = 0.7,
      max_tokens = 2048,
    } = options;

    const response = await fetch(`${MINIMAX_API_URL}/text/chatcompletion_pro`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        tokens_to_generate: max_tokens,
        temperature,
        prompt,
      }),
    });

    if (!response.ok) {
      throw new Error(`MiniMax API error: ${response.statusText}`);
    }

    const data = await response.json();
    return { text: data.choices?.[0]?.message?.content || "" };
  }

  /**
   * Embeddings - for vector search
   * Model: emba
   */
  async embeddings(texts: string[]): Promise<number[][]> {
    const response = await fetch(`${MINIMAX_API_URL}/embeddings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: "embm",
        texts,
      }),
    });

    if (!response.ok) {
      throw new Error(`MiniMax API error: ${response.statusText}`);
    }

    const data: EmbeddingResponse = await response.json();
    return data.data.map(d => d.embedding);
  }

  /**
   * T2A - Text to Speech
   */
  async textToSpeech(text: string, options: {
    voice_id?: string;
    speed?: number;
  } = {}): Promise<ArrayBuffer> {
    const { voice_id = "male-qn-qingse", speed = 1.0 } = options;

    const response = await fetch(`${MINIMAX_API_URL}/t2a_v2`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: "speech-01",
        text,
        voice_setting: {
          voice_id,
          speed,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`MiniMax API error: ${response.statusText}`);
    }

    return response.arrayBuffer();
  }

  /**
   * Image generation
   */
  async generateImage(prompt: string, options: {
    model?: string;
    width?: number;
    height?: number;
  } = {}): Promise<{ image_url: string }> {
    const { model = "image-01", width = 1024, height = 1024 } = options;

    const response = await fetch(`${MINIMAX_API_URL}/image_generation`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        prompt,
        width,
        height,
      }),
    });

    if (!response.ok) {
      throw new Error(`MiniMax API error: ${response.statusText}`);
    }

    const data = await response.json();
    return { image_url: data.data?.[0]?.image_url || "" };
  }
}

// Singleton instance
let minimaxInstance: MiniMaxAI | null = null;

export function getMiniMaxAI(): MiniMaxAI {
  if (!minimaxInstance) {
    const apiKey = process.env.MINIMAX_API_KEY;
    if (!apiKey) {
      throw new Error("MINIMAX_API_KEY is not set");
    }
    minimaxInstance = new MiniMaxAI({
      apiKey,
      groupId: process.env.MINIMAX_GROUP_ID,
    });
  }
  return minimaxInstance;
}

// RAG utilities using MiniMax
export async function generateQueryEmbedding(query: string): Promise<number[]> {
  const ai = getMiniMaxAI();
  const embeddings = await ai.embeddings([query]);
  return embeddings[0];
}

export async function generateTextEmbedding(text: string): Promise<number[]> {
  const ai = getMiniMaxAI();
  const embeddings = await ai.embeddings([text]);
  return embeddings[0];
}

export async function generateBrainResponse(
  query: string,
  context: string[],
  options: { temperature?: number; max_tokens?: number } = {}
): Promise<string> {
  const ai = getMiniMaxAI();

  const messages: ChatMessage[] = [
    {
      role: "system",
      content: `You are Beevr, a helpful AI assistant for teams. Use the following context to answer questions. If the context doesn't contain relevant information, say you don't know.

Context:
${context.map((c, i) => `[${i + 1}] ${c}`).join("\n\n")}`,
    },
    {
      role: "user",
      content: query,
    },
  ];

  const response = await ai.chat(messages, options);
  return response.choices[0]?.message?.content || "";
}

export async function generateAgentPlan(
  prompt: string,
  options: { temperature?: number } = {}
): Promise<{
  name: string;
  description: string;
  steps: string[];
  trigger: { type: string; schedule: string };
  riskLevel: string;
}> {
  const ai = getMiniMaxAI();

  const messages: ChatMessage[] = [
    {
      role: "system",
      content: `You are an AI agent planner. Given a user's request, create a detailed agent plan.

Return a JSON object with:
- name: Agent name (max 50 chars)
- description: Brief description of what the agent does
- steps: Array of step descriptions (3-10 steps)
- trigger: { type: "schedule" | "event", schedule: "Cron-like description" }
- riskLevel: "green" | "yellow" | "orange" | "red"

Example:
{
  "name": "Customer Complaint Watchdog",
  "description": "Monitors customer emails for complaints and posts summaries to Slack",
  "steps": ["Check emails from last 24 hours", "Identify complaints", "Group by theme", "Post to Slack"],
  "trigger": { "type": "schedule", "schedule": "Weekdays at 9 AM" },
  "riskLevel": "yellow"
}`,
    },
    {
      role: "user",
      content: prompt,
    },
  ];

  const response = await ai.chat(messages, { temperature: options.temperature || 0.7 });
  const content = response.choices[0]?.message?.content || "{}";

  try {
    // Try to parse as JSON
    const cleaned = content.replace(/```json\n?/g, "").replace(/\n?```/g, "").trim();
    return JSON.parse(cleaned);
  } catch {
    // Return placeholder if parsing fails
    return {
      name: `Agent: ${prompt.substring(0, 30)}`,
      description: prompt,
      steps: ["Step 1", "Step 2", "Step 3"],
      trigger: { type: "schedule", schedule: "Daily at 9 AM" },
      riskLevel: "yellow",
    };
  }
}
