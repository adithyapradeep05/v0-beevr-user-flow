import { addMemory, isMemoryServiceConfigured } from "@/lib/memory/client";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const content = typeof body.content === "string" ? body.content.trim() : "";

  if (!content) {
    return NextResponse.json({ error: "content is required" }, { status: 400 });
  }

  if (!isMemoryServiceConfigured) {
    return NextResponse.json(
      { error: "Memory service is not configured" },
      { status: 503 }
    );
  }

  const result = await addMemory({
    content,
    userId: user.id,
    agentId: typeof body.agentId === "string" ? body.agentId : undefined,
    runId: typeof body.runId === "string" ? body.runId : undefined,
    metadata: typeof body.metadata === "object" && body.metadata ? body.metadata : {},
  });

  return NextResponse.json(result);
}
