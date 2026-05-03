import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { parseFileContent, chunkText, generateEmbeddingsBatch, EMBEDDING_DIMENSIONS } from "@/lib/rag";

export const runtime = "nodejs";
export const maxDuration = 60;

const ALLOWED_FILE_TYPES = ["pdf", "docx", "doc", "txt", "md", "markdown", "csv"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

interface ParsedDocument {
  title: string;
  content: string;
  fileType: string;
}

async function parseUploadFile(file: File): Promise<ParsedDocument> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const fileType = file.name.split(".").pop() || file.name;

  if (!ALLOWED_FILE_TYPES.includes(fileType.toLowerCase())) {
    throw new Error(`File type not supported: ${fileType}`);
  }

  const content = await parseFileContent(buffer, fileType);
  const title = file.name.replace(/\.[^/.]+$/, ""); // Remove extension

  return { title, content, fileType };
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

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

    const formData = await request.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No files provided" }, { status: 400 });
    }

    const results: Array<{
      id?: string;
      title: string;
      status: "success" | "error";
      error?: string;
      chunksCreated?: number;
    }> = [];

    for (const file of files) {
      try {
        // Validate file size
        if (file.size > MAX_FILE_SIZE) {
          results.push({
            title: file.name,
            status: "error",
            error: `File too large. Max size is ${MAX_FILE_SIZE / 1024 / 1024}MB`,
          });
          continue;
        }

        // Parse file content
        const parsed = await parseUploadFile(file);

        if (!parsed.content || parsed.content.trim().length === 0) {
          results.push({
            title: file.name,
            status: "error",
            error: "File contains no readable content",
          });
          continue;
        }

        // Chunk the content
        const chunks = chunkText(parsed.content);

        // Create document record first
        const { data: doc, error: docError } = await supabase
          .from("docs")
          .insert({
            workspace_id: profile.current_workspace_id,
            title: parsed.title,
            content: parsed.content,
            file_type: parsed.fileType,
            metadata: {
              original_filename: file.name,
              file_size: file.size,
              chunk_count: chunks.length,
            },
            embeddings: Array(EMBEDDING_DIMENSIONS).fill(0), // Placeholder, will be updated
          })
          .select()
          .single();

        if (docError) {
          throw docError;
        }

        // Generate embeddings for each chunk
        const textsToEmbed = chunks.map((chunk) => chunk.text);
        const embeddings = await generateEmbeddingsBatch(textsToEmbed);

        // Average embeddings for the full document
        const avgEmbedding = embeddings.reduce(
          (acc, emb) => acc.map((val, i) => val + emb[i]),
          Array(EMBEDDING_DIMENSIONS).fill(0)
        ).map((val) => val / embeddings.length);

        // Update document with actual embeddings
        const { error: updateError } = await supabase
          .from("docs")
          .update({ embeddings: avgEmbedding })
          .eq("id", doc.id);

        if (updateError) {
          console.error("Failed to update embeddings:", updateError);
        }

        results.push({
          id: doc.id,
          title: file.name,
          status: "success",
          chunksCreated: chunks.length,
        });
      } catch (error) {
        console.error(`Error processing file ${file.name}:`, error);
        results.push({
          title: file.name,
          status: "error",
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    const successCount = results.filter((r) => r.status === "success").length;
    const errorCount = results.filter((r) => r.status === "error").length;

    return NextResponse.json({
      message: `Processed ${files.length} files. ${successCount} succeeded, ${errorCount} failed.`,
      results,
    }, { status: errorCount === files.length ? 500 : 200 });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed" },
      { status: 500 }
    );
  }
}

export const config = {
  api: {
    bodyParser: false,
  },
};
