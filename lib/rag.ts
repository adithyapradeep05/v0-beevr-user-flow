import OpenAI from "openai";
import { createClient } from "@/lib/supabase/server";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const EMBEDDING_MODEL = "text-embedding-3-small";
const EMBEDDING_DIMENSIONS = 1536;
const DEFAULT_CHUNK_SIZE = 512;
const DEFAULT_CHUNK_OVERLAP = 50;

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

/**
 * Generates an embedding for a given text using OpenAI's embedding model.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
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
  const embeddings: number[][] = [];

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const response = await openai.embeddings.create({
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
    if (startIndex <= chunks[chunks.length - 1]?.startIndex ?? 0) {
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
    if (spaceIndex > start + chunkSize * 0.5) {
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
