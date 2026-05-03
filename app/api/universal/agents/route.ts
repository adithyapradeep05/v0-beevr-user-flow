import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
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
    .select("id, name, description, status, risk_level, config, created_at")
    .eq("workspace_id", profile.current_workspace_id)
    .eq("status", "active")
    .order("created_at", { ascending: false });

  return NextResponse.json({ agents: agents || [] });
}
