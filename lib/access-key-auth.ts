import { createHash } from "crypto";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { getPermissionScopes, hasScope, SCOPES, Scope } from "@/lib/api-keys";

export type AccessKeyAuthContext = {
  supabase: SupabaseClient;
  accessKey: {
    id: string;
    workspaceId: string;
    name: string;
    toolType: string;
    permissionLevel: string;
    safetyLevel: string;
    scope: string;
    scopeTeam: string | null;
    scopeCollections: string[] | null;
    scopeDocs: string[] | null;
    scopes: string[];
    canReadDocs: boolean;
    canAskBrain: boolean;
    canBuildTools: boolean;
    canRunAgents: boolean;
    canSubmitApprovals: boolean;
    blockExternalMessages: boolean;
    blockDeleteData: boolean;
    requireApprovalTools: boolean;
    requireApprovalAgents: boolean;
    logAllActions: boolean;
  };
};

type AccessKeyRow = {
  id: string;
  workspace_id: string;
  name: string;
  tool_type: string;
  permission_level: string;
  safety_level: string;
  scope: string;
  scope_team: string | null;
  scope_collections: string[] | null;
  scope_docs: string[] | null;
  expires_at: string | null;
  is_active: boolean;
  usage_count: number | null;
  can_read_docs: boolean;
  can_ask_brain: boolean;
  can_build_tools: boolean;
  can_run_agents: boolean;
  can_submit_approvals: boolean;
  block_external_messages: boolean;
  block_delete_data: boolean;
  require_approval_tools: boolean;
  require_approval_agents: boolean;
  log_all_actions: boolean;
};

export function getBearerAccessKey(request: Request): string | null {
  const authorization = request.headers.get("authorization");
  if (authorization?.toLowerCase().startsWith("bearer ")) {
    return authorization.slice("bearer ".length).trim();
  }

  return request.headers.get("x-api-key")?.trim() || null;
}

export function createServiceClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is required for Workspace Access Key API auth");
  }

  return createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function authenticateAccessKey(request: Request): Promise<AccessKeyAuthContext | null> {
  const rawKey = getBearerAccessKey(request);
  if (!rawKey) return null;

  const supabase = createServiceClient();
  const keyHash = createHash("sha256").update(rawKey).digest("hex");

  const { data, error } = await supabase
    .from("access_keys")
    .select("*")
    .eq("key_hash", keyHash)
    .single();

  const accessKey = data as AccessKeyRow | null;

  if (error || !accessKey) {
    await logAccessKeyAuthFailure(supabase, request, "invalid_key");
    throw Object.assign(new Error("Invalid access key"), { status: 401 });
  }

  if (!accessKey.is_active) {
    await logAccessKeyAuthFailure(supabase, request, "disabled_key");
    throw Object.assign(new Error("Access key is disabled"), { status: 403 });
  }

  if (accessKey.expires_at && new Date(accessKey.expires_at).getTime() < Date.now()) {
    await logAccessKeyAuthFailure(supabase, request, "expired_key", accessKey.id);
    throw Object.assign(new Error("Access key has expired"), { status: 403 });
  }

  await supabase
    .from("access_keys")
    .update({
      last_used_at: new Date().toISOString(),
      usage_count: (accessKey.usage_count || 0) + 1,
    })
    .eq("id", accessKey.id);

  const scopes = getPermissionScopes(accessKey.permission_level);

  return {
    supabase,
    accessKey: {
      id: accessKey.id,
      workspaceId: accessKey.workspace_id,
      name: accessKey.name,
      toolType: accessKey.tool_type,
      permissionLevel: accessKey.permission_level,
      safetyLevel: accessKey.safety_level,
      scope: accessKey.scope,
      scopeTeam: accessKey.scope_team,
      scopeCollections: accessKey.scope_collections,
      scopeDocs: accessKey.scope_docs,
      scopes,
      canReadDocs: accessKey.can_read_docs,
      canAskBrain: accessKey.can_ask_brain,
      canBuildTools: accessKey.can_build_tools,
      canRunAgents: accessKey.can_run_agents,
      canSubmitApprovals: accessKey.can_submit_approvals,
      blockExternalMessages: accessKey.block_external_messages,
      blockDeleteData: accessKey.block_delete_data,
      requireApprovalTools: accessKey.require_approval_tools,
      requireApprovalAgents: accessKey.require_approval_agents,
      logAllActions: accessKey.log_all_actions,
    },
  };
}

export function requireAccessKeyScope(context: AccessKeyAuthContext, scope: Scope) {
  if (!hasScope(context.accessKey.scopes, scope)) {
    throw Object.assign(new Error(`Access key is missing required scope: ${scope}`), { status: 403 });
  }
}

export function requireAccessKeyCapability(
  context: AccessKeyAuthContext,
  capability: "read_docs" | "ask_brain" | "build_tools" | "run_agents" | "submit_approvals"
) {
  const allowed = {
    read_docs: context.accessKey.canReadDocs,
    ask_brain: context.accessKey.canAskBrain,
    build_tools: context.accessKey.canBuildTools,
    run_agents: context.accessKey.canRunAgents,
    submit_approvals: context.accessKey.canSubmitApprovals,
  }[capability];

  if (!allowed) {
    throw Object.assign(new Error(`Access key cannot ${capability.replace("_", " ")}`), { status: 403 });
  }
}

export async function logAccessKeyAction(
  context: AccessKeyAuthContext,
  request: Request,
  action: string,
  details: Record<string, unknown> = {},
  success = true
) {
  if (!context.accessKey.logAllActions) return;

  await context.supabase.from("access_key_logs").insert({
    access_key_id: context.accessKey.id,
    action,
    details,
    success,
    ip_address: getClientIp(request),
    user_agent: request.headers.get("user-agent"),
  });
}

async function logAccessKeyAuthFailure(
  supabase: SupabaseClient,
  request: Request,
  reason: string,
  accessKeyId?: string
) {
  if (!accessKeyId) return;

  await supabase.from("access_key_logs").insert({
    access_key_id: accessKeyId,
    action: "auth_failed",
    details: { reason },
    success: false,
    ip_address: getClientIp(request),
    user_agent: request.headers.get("user-agent"),
  });
}

function getClientIp(request: Request): string | null {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    null
  );
}

export { SCOPES };
