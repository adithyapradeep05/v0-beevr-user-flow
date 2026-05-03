export type MemoryRecord = {
  id?: string;
  memory?: string;
  text?: string;
  score?: number;
  metadata?: Record<string, unknown>;
};

type AddMemoryInput = {
  content: string;
  userId: string;
  agentId?: string;
  runId?: string;
  metadata?: Record<string, unknown>;
};

type SearchMemoryInput = {
  query: string;
  userId: string;
  agentId?: string;
  runId?: string;
  limit?: number;
};

const memoryServiceUrl = process.env.MEMORY_SERVICE_URL;
const memoryServiceApiKey = process.env.MEMORY_SERVICE_API_KEY;

export const isMemoryServiceConfigured = Boolean(memoryServiceUrl);

function memoryHeaders() {
  return {
    "Content-Type": "application/json",
    ...(memoryServiceApiKey ? { "X-API-Key": memoryServiceApiKey } : {}),
  };
}

export async function addMemory(input: AddMemoryInput) {
  if (!memoryServiceUrl) return { skipped: true };

  const response = await fetch(`${memoryServiceUrl.replace(/\/$/, "")}/memories`, {
    method: "POST",
    headers: memoryHeaders(),
    body: JSON.stringify({
      content: input.content,
      user_id: input.userId,
      agent_id: input.agentId,
      run_id: input.runId,
      metadata: input.metadata || {},
    }),
  });

  if (!response.ok) {
    throw new Error(`Memory service add failed with ${response.status}`);
  }

  return response.json();
}

export async function searchMemories(input: SearchMemoryInput): Promise<MemoryRecord[]> {
  if (!memoryServiceUrl) return [];

  const response = await fetch(`${memoryServiceUrl.replace(/\/$/, "")}/memories/search`, {
    method: "POST",
    headers: memoryHeaders(),
    body: JSON.stringify({
      query: input.query,
      user_id: input.userId,
      agent_id: input.agentId,
      run_id: input.runId,
      limit: input.limit || 8,
    }),
  });

  if (!response.ok) {
    throw new Error(`Memory service search failed with ${response.status}`);
  }

  const payload = (await response.json()) as { memories?: MemoryRecord[] | { results?: MemoryRecord[] } };
  if (Array.isArray(payload.memories)) return payload.memories;
  if (payload.memories && Array.isArray(payload.memories.results)) return payload.memories.results;
  return [];
}

export function formatMemoriesForPrompt(memories: MemoryRecord[]) {
  return memories
    .map((memory) => memory.memory || memory.text)
    .filter((value): value is string => Boolean(value))
    .slice(0, 8)
    .map((value) => `- ${value}`)
    .join("\n");
}
