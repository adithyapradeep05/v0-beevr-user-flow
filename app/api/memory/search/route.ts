import { isMemoryServiceConfigured, searchMemories } from "@/lib/memory/client";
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
  const query = typeof body.query === "string" ? body.query.trim() : "";

  if (!query) {
    return NextResponse.json({ error: "query is required" }, { status: 400 });
  }

  if (!isMemoryServiceConfigured) {
    return NextResponse.json({ memories: [], warning: "Memory service is not configured" });
  }

  const memories = await searchMemories({
    query,
    userId: user.id,
    agentId: typeof body.agentId === "string" ? body.agentId : undefined,
    runId: typeof body.runId === "string" ? body.runId : undefined,
    limit: typeof body.limit === "number" ? body.limit : undefined,
  });

  return NextResponse.json({ memories });
}
