type SetupKeyInfo = {
  name: string;
  key_prefix: string;
  tool_type: string;
  permission_level: string;
  safety_level: string;
  scope: string;
  expires_at: string | null;
  full_key?: string;
};

const toolLabels: Record<string, string> = {
  opencode: "OpenCode",
  claude_code: "Claude Code",
  cursor: "Cursor",
  windsurf: "Windsurf",
  custom_cli: "Custom CLI",
  internal_app: "Internal App",
  other: "AI tool",
};

export type AccessKeySetupInstructions = {
  systemPrompt: string;
  env: string;
  apiCurl: string;
  mcpJson: string;
  notes: string[];
};

export function buildAccessKeySetupInstructions(
  key: SetupKeyInfo,
  baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://app.beevr.com"
): AccessKeySetupInstructions {
  const toolName = toolLabels[key.tool_type] || toolLabels.other;
  const displayKey = key.full_key || `${key.key_prefix}...`;

  return {
    systemPrompt: `You are connected to the Beevr workspace through the "${key.name}" Workspace Access Key.
Use Beevr to search approved workspace knowledge, ask the company brain, build tools in sandbox, run allowed approved agents, and submit risky work for review.
Do not send external messages, delete data, install tools, activate agents, or access restricted docs unless Beevr explicitly returns approval for that action.
Default to source-backed answers and include Beevr source IDs or links when available.`,
    env: `export BEEVR_BASE_URL="${baseUrl}"
export BEEVR_ACCESS_KEY="${displayKey}"`,
    apiCurl: `curl -s "${baseUrl}/api/universal" \\
  -H "Authorization: Bearer ${displayKey}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "action": "query_brain",
    "query": "What docs explain our customer onboarding process?"
  }'`,
    mcpJson: `{
  "mcpServers": {
    "beevr": {
      "url": "${baseUrl}/api/universal/mcp",
      "headers": {
        "Authorization": "Bearer ${displayKey}"
      }
    }
  }
}`,
    notes: [
      `Tool: ${toolName}`,
      `Permission level: ${key.permission_level}`,
      `Safety level: ${key.safety_level}`,
      `Scope: ${key.scope}`,
      key.expires_at ? `Expires: ${key.expires_at}` : "No expiration set",
      "The full key is only shown immediately after creation.",
    ],
  };
}
