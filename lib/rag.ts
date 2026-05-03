import OpenAI from "openai";
import { createClient } from "@/lib/supabase/server";

const EMBEDDING_MODEL = "text-embedding-3-small";
const EMBEDDING_DIMENSIONS = 1536;
const DEFAULT_CHUNK_SIZE = 512;
const DEFAULT_CHUNK_OVERLAP = 50;

let openaiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || "sk-dummy",
    });
  }
  return openaiClient;
}

export interface Source {
  id: string;
  type: string;
  title: string;
  link: string;
  content: string;
  similarity: number;
}

export interface StreamChunk {
  type: "text" | "source" | "suggestion" | "done";
  content: string;
  source?: Source;
}

export interface DocumentChunk {
  text: string;
  startIndex: number;
  endIndex: number;
  chunkIndex: number;
}

export interface EmbeddedChunk extends DocumentChunk {
  embedding: number[];
}

export interface SearchResult {
  id: string;
  workspace_id: string;
  title: string;
  content: string;
  file_type: string;
  metadata: Record<string, unknown> | null;
  similarity: number;
}

function isMissingSchemaError(error: { code?: string; message?: string; details?: string } | null | undefined): boolean {
  if (!error) return false;
  const text = `${error.message ?? ""} ${error.details ?? ""}`.toLowerCase();
  return (
    error.code === "42P01" ||
    error.code === "42883" ||
    error.code === "PGRST202" ||
    error.code === "PGRST205" ||
    text.includes("does not exist") ||
    text.includes("could not find the function") ||
    text.includes("schema cache")
  );
}

function normalizeSearchResult(row: Record<string, unknown>): SearchResult {
  return {
    id: String(row.id),
    workspace_id: String(row.workspace_id),
    title: String(row.title ?? row.name ?? "Untitled document"),
    content: String(row.content ?? ""),
    file_type: String(row.file_type ?? row.type ?? "unknown"),
    metadata: (row.metadata as Record<string, unknown> | null) ?? null,
    similarity: typeof row.similarity === "number" ? row.similarity : 0,
  };
}

/**
 * Generates an embedding for a given text using OpenAI's embedding model.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const client = getOpenAIClient();
  const response = await client.embeddings.create({
    model: EMBEDDING_MODEL,
    input: text,
    dimensions: EMBEDDING_DIMENSIONS,
  });

  return response.data[0].embedding;
}

/**
 * Generates embeddings for multiple texts in batch.
 */
export async function generateEmbeddingsBatch(
  texts: string[],
  batchSize: number = 100
): Promise<number[][]> {
  const client = getOpenAIClient();
  const embeddings: number[][] = [];

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const response = await client.embeddings.create({
      model: EMBEDDING_MODEL,
      input: batch,
      dimensions: EMBEDDING_DIMENSIONS,
    });

    embeddings.push(...response.data.map((d) => d.embedding));
  }

  return embeddings;
}

/**
 * Chunks text into smaller pieces for embedding.
 * Uses a simple character-based chunking strategy with overlap.
 */
export function chunkText(
  text: string,
  chunkSize: number = DEFAULT_CHUNK_SIZE,
  chunkOverlap: number = DEFAULT_CHUNK_OVERLAP
): DocumentChunk[] {
  const chunks: DocumentChunk[] = [];
  let startIndex = 0;
  let chunkIndex = 0;

  // Clean and normalize text
  const cleanedText = text.replace(/\s+/g, " ").trim();

  while (startIndex < cleanedText.length) {
    let endIndex = Math.min(startIndex + chunkSize, cleanedText.length);

    // Try to break at a sentence or paragraph boundary
    if (endIndex < cleanedText.length) {
      const breakPoint = findBreakPoint(cleanedText, startIndex, endIndex);
      if (breakPoint > startIndex) {
        endIndex = breakPoint;
      }
    }

    const chunkText = cleanedText.slice(startIndex, endIndex).trim();

    if (chunkText.length > 0) {
      chunks.push({
        text: chunkText,
        startIndex,
        endIndex,
        chunkIndex,
      });
      chunkIndex++;
    }

    // Move start index with overlap
    startIndex = endIndex - chunkOverlap;
    const previousStartIndex = chunks[chunks.length - 1]?.startIndex ?? -1;
    if (startIndex <= previousStartIndex) {
      startIndex = endIndex;
    }
  }

  return chunks;
}

/**
 * Finds a good break point for chunking (at sentence or paragraph boundaries).
 */
function findBreakPoint(text: string, start: number, end: number): number {
  // Look for sentence endings
  const sentenceEnders = [". ", "! ", "? ", "\n\n", "\n"];
  let latestBreak = start;

  for (const ender of sentenceEnders) {
    const lastOccurrence = text.lastIndexOf(ender, end - 1);
    if (lastOccurrence > latestBreak) {
      latestBreak = lastOccurrence + ender.length;
    }
  }

  // If no good break point found, try word boundaries
  if (latestBreak === start) {
    const spaceIndex = text.lastIndexOf(" ", end - 1);
    if (spaceIndex > start + (end - start) * 0.5) {
      latestBreak = spaceIndex + 1;
    }
  }

  return latestBreak;
}

/**
 * Chunks text into semantic units (paragraphs) for better context preservation.
 */
export function chunkByParagraphs(text: string): DocumentChunk[] {
  const chunks: DocumentChunk[] = [];
  const paragraphs = text.split(/\n\n+/g).filter((p) => p.trim().length > 0);

  let globalIndex = 0;
  let chunkIndex = 0;

  for (const paragraph of paragraphs) {
    const trimmedParagraph = paragraph.trim();
    const startIndex = text.indexOf(trimmedParagraph, globalIndex);
    const endIndex = startIndex + trimmedParagraph.length;

    chunks.push({
      text: trimmedParagraph,
      startIndex,
      endIndex,
      chunkIndex,
    });

    globalIndex = endIndex;
    chunkIndex++;
  }

  return chunks;
}

/**
 * Processes a document: chunks it and generates embeddings for each chunk.
 */
export async function processDocument(
  content: string,
  options: {
    chunkSize?: number;
    chunkOverlap?: number;
    byParagraphs?: boolean;
  } = {}
): Promise<EmbeddedChunk[]> {
  const { chunkSize = DEFAULT_CHUNK_SIZE, chunkOverlap = DEFAULT_CHUNK_OVERLAP, byParagraphs = false } = options;

  const chunks = byParagraphs ? chunkByParagraphs(content) : chunkText(content, chunkSize, chunkOverlap);

  const textsToEmbed = chunks.map((chunk) => chunk.text);
  const embeddings = await generateEmbeddingsBatch(textsToEmbed);

  return chunks.map((chunk, index) => ({
    ...chunk,
    embedding: embeddings[index],
  }));
}

/**
 * Normalizes a vector to unit length.
 */
export function normalizeVector(vector: number[]): number[] {
  const magnitude = Math.sqrt(vector.reduce((sum, val) => sum + val * val, 0));
  if (magnitude === 0) return vector;
  return vector.map((val) => val / magnitude);
}

/**
 * Computes cosine similarity between two vectors.
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) {
    throw new Error("Vectors must have the same dimensions");
  }

  const dotProduct = vecA.reduce((sum, val, i) => sum + val * vecB[i], 0);
  const magnitudeA = Math.sqrt(vecA.reduce((sum, val) => sum + val * val, 0));
  const magnitudeB = Math.sqrt(vecB.reduce((sum, val) => sum + val * val, 0));

  if (magnitudeA === 0 || magnitudeB === 0) return 0;
  return dotProduct / (magnitudeA * magnitudeB);
}

/**
 * Parses different file types and extracts text content.
 */
export async function parseFileContent(
  buffer: Buffer,
  fileType: string
): Promise<string> {
  const contentType = fileType.toLowerCase().split(".").pop() || fileType;

  switch (contentType) {
    case "pdf":
      return parsePdf(buffer);
    case "docx":
    case "doc":
      return parseDocx(buffer);
    case "txt":
    case "md":
    case "markdown":
      return buffer.toString("utf-8");
    case "csv":
      return parseCsv(buffer);
    default:
      // Try to read as text
      try {
        return buffer.toString("utf-8");
      } catch {
        throw new Error(`Unsupported file type: ${fileType}`);
      }
  }
}

async function parsePdf(buffer: Buffer): Promise<string> {
  // Dynamic import for pdf-parse to avoid issues with Next.js server-side rendering
  const pdfParse = (await import("pdf-parse")).default;
  const data = await pdfParse(buffer);
  return data.text;
}

async function parseDocx(buffer: Buffer): Promise<string> {
  // Dynamic import for mammoth
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

function parseCsv(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    // Dynamic import for papaparse
    import("papaparse").then((Papa) => {
      Papa.default.parse(buffer.toString("utf-8"), {
        complete: (results) => {
          // Convert CSV rows to readable text
          const lines = results.data
            .map((row: unknown) => {
              if (Array.isArray(row)) {
                return row.join(", ");
              }
              return String(row);
            })
            .filter((line: string) => line.trim().length > 0);
          resolve(lines.join("\n"));
        },
        error: (error: Error) => {
          reject(error);
        },
      });
    });
  });
}

/**
 * Builds a context string from search results for LLM consumption.
 */
export function buildContextString(
  results: SearchResult[],
  maxLength: number = 4000
): string {
  let context = "";
  const sources: string[] = [];

  for (const result of results) {
    const chunk = `Source: ${result.title}\n${result.content}\n\n`;
    if (context.length + chunk.length > maxLength) {
      break;
    }
    context += chunk;
    sources.push(result.title);
  }

  if (results.length > 0) {
    context += `---\nSources: ${sources.join(", ")}`;
  }

  return context;
}

/**
 * Formats search results for API response.
 */
export function formatSearchResults(
  results: SearchResult[],
  query: string
): {
  answer: string;
  sources: Array<{
    id: string;
    title: string;
    content: string;
    similarity: number;
    fileType: string;
  }>;
} {
  return {
    answer: `Based on the search results, here is the relevant context for: "${query}"`,
    sources: results.map((r) => ({
      id: r.id,
      title: r.title,
      content: r.content,
      similarity: r.similarity,
      fileType: r.file_type,
    })),
  };
}

export { EMBEDDING_MODEL, EMBEDDING_DIMENSIONS };

/**
 * Streams a RAG query response using OpenAI chat completions with streaming.
 * Searches Supabase vector store for context, then generates a streamed response.
 */
export async function* streamRAGQuery(
  message: string,
  workspaceId: string,
  conversationContext: Array<{ role: string; content: string }>
): AsyncGenerator<StreamChunk> {
  const supabase = await createClient();

  let results: SearchResult[] = [];

  try {
    // First, embed the user's query for vector search
    const queryEmbedding = await generateEmbedding(message);

    // Search Supabase for relevant documents using vector similarity.
    const { data: searchResults, error: searchError } = await supabase.rpc("match_documents", {
      query_embedding: queryEmbedding,
      match_workspace_id: workspaceId,
      match_limit: 10,
      match_threshold: 0.5,
    });

    if (searchError) {
      if (isMissingSchemaError(searchError)) {
        console.warn("RAG search unavailable; missing match_documents RPC or docs schema:", searchError.message);
      } else {
        throw new Error(searchError.message);
      }
    } else {
      results = ((searchResults || []) as Record<string, unknown>[]).map(normalizeSearchResult);
    }
  } catch (error) {
    console.error("RAG search error:", error);
    yield {
      type: "text",
      content: "I couldn't search the knowledge base right now. Please try again once indexing is available.",
    };
    yield { type: "done", content: "" };
    return;
  }

  // If no docs found, yield a message and stop
  if (results.length === 0) {
    yield {
      type: "text",
      content: "I couldn't find any relevant documents in your workspace to answer this question. Try uploading some documents first!",
    };
    yield { type: "done", content: "" };
    return;
  }

  // Build context string from search results
  const contextString = buildContextString(results);

  // Build messages array with system prompt, context, and conversation history
  const systemPrompt = `You are Beevr, an intelligent assistant that helps team members find and synthesize information from their company's knowledge base.

When answering:
1. Use the provided context from company documents
2. If the answer is spread across multiple sources, synthesize them coherently
3. If the context doesn't contain enough information, say so honestly
4. Be specific and cite which documents support your answer
5. Keep responses concise but thorough

Context from company documents:
${contextString}`;

  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: "system", content: systemPrompt },
    ...conversationContext.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    { role: "user", content: message },
  ];

  // Stream the response from OpenAI
  const client = getOpenAIClient();
  const stream = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages,
    stream: true,
    temperature: 0.7,
    max_tokens: 2000,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) {
      yield { type: "text", content };
    }
  }

  // Yield sources
  for (const result of results.slice(0, 3)) {
    yield {
      type: "source",
      content: "",
      source: {
        id: result.id,
        type: result.file_type,
        title: result.title,
        link: `/dashboard/docs/${result.id}`,
        content: result.content.slice(0, 200) + "...",
        similarity: result.similarity,
      },
    };
  }

  yield { type: "done", content: "" };
}

/**
 * Generates follow-up suggestions based on query, answer, and conversation context.
 */
export async function generateSuggestions(
  query: string,
  answer: string,
  conversationContext: Array<{ role: string; content: string }>
): Promise<string[]> {
  const messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
    {
      role: "system",
      content: `You are Beevr, an intelligent assistant helping users explore their company's knowledge base.
Based on the conversation, generate 3 natural follow-up questions the user might ask.
These should be concise (under 60 characters each), specific to the topic, and help deepen understanding.
Return ONLY a JSON array of strings, nothing else.`,
    },
    ...conversationContext.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    {
      role: "user",
      content: `User asked: "${query}"
Your answer mentioned: "${answer.slice(0, 200)}..."
Generate 3 follow-up questions the user might ask next:`,
    },
  ];

  try {
    const client = getOpenAIClient();
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      temperature: 0.8,
      max_tokens: 300,
    });

    const content = response.choices[0]?.message?.content;
    if (!content) return [];

    // Try to parse as JSON array
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed)) {
      return parsed.slice(0, 3);
    }
  } catch (error) {
    console.error("Suggestion generation error:", error);
  }

  // Fallback suggestions
  return [
    "Can you tell me more about this?",
    "What are the key takeaways?",
    "How does this compare to similar cases?",
  ];
}
