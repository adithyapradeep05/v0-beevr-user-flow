import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateAPIKey, getKeyPrefix, hashAPIKey } from "@/lib/api-keys";
import { buildAccessKeySetupInstructions } from "@/lib/access-key-setup";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: key } = await supabase
    .from("access_keys")
    .select("*")
    .eq("id", id)
    .single();

  if (!key) {
    return NextResponse.json({ error: "Access key not found" }, { status: 404 });
  }

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", key.workspace_id)
    .eq("user_id", user.id)
    .single();

  if (!membership || !["owner", "admin"].includes(membership.role)) {
    return NextResponse.json({ error: "Only workspace admins can rotate access keys" }, { status: 403 });
  }

  const apiKey = generateAPIKey();
  const keyHash = hashAPIKey(apiKey);
  const keyPrefix = getKeyPrefix(apiKey);

  const { data: updated, error } = await supabase
    .from("access_keys")
    .update({
      key_hash: keyHash,
      key_prefix: keyPrefix,
      last_used_at: null,
      usage_count: 0,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from("access_key_logs").insert({
    access_key_id: id,
    action: "rotated",
    details: {
      old_prefix: key.key_prefix,
      new_prefix: keyPrefix,
    },
    success: true,
  });

  return NextResponse.json({
    key: {
      id: updated.id,
      name: updated.name,
      key_prefix: updated.key_prefix,
      full_key: apiKey,
      tool_type: updated.tool_type,
      scope: updated.scope,
      permission_level: updated.permission_level,
      safety_level: updated.safety_level,
      expires_at: updated.expires_at,
      updated_at: updated.updated_at,
    },
    setup: buildAccessKeySetupInstructions({
      name: updated.name,
      key_prefix: updated.key_prefix,
      full_key: apiKey,
      tool_type: updated.tool_type,
      permission_level: updated.permission_level,
      safety_level: updated.safety_level,
      scope: updated.scope,
      expires_at: updated.expires_at,
    }),
  });
}
