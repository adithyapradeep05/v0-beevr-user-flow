import { createHash, randomBytes } from 'crypto'

export const SCOPES = {
  // MCP Server scopes
  MCP_SERVER_READ: 'mcp:server:read',
  MCP_SERVER_WRITE: 'mcp:server:write',
  MCP_SERVER_ADMIN: 'mcp:server:admin',

  // MCP Resource scopes
  MCP_RESOURCE_READ: 'mcp:resource:read',
  MCP_RESOURCE_WRITE: 'mcp:resource:write',

  // MCP Tool scopes
  MCP_TOOL_READ: 'mcp:tool:read',
  MCP_TOOL_EXECUTE: 'mcp:tool:execute',

  // MCP Prompt scopes
  MCP_PROMPT_READ: 'mcp:prompt:read',
  MCP_PROMPT_WRITE: 'mcp:prompt:write',

  // Agent scopes
  AGENT_READ: 'agent:read',
  AGENT_WRITE: 'agent:write',
  AGENT_EXECUTE: 'agent:execute',

  // Workspace scopes
  WORKSPACE_READ: 'workspace:read',
  WORKSPACE_WRITE: 'workspace:write',

  // Docs scopes
  DOCS_READ: 'docs:read',
  DOCS_WRITE: 'docs:write',

  // Brain scopes
  BRAIN_READ: 'brain:read',
  BRAIN_WRITE: 'brain:write',
} as const

export type Scope = typeof SCOPES[keyof typeof SCOPES]

// Generate a new API key
export function generateAPIKey(): string {
  const prefix = 'bee'
  const randomPart = randomBytes(24).toString('base64url')
  return `${prefix}_${randomPart}`
}

// Hash an API key for storage
export function hashAPIKey(key: string): string {
  return createHash('sha256').update(key).digest('hex')
}

// Get prefix from key for display
export function getKeyPrefix(key: string): string {
  const parts = key.split('_')
  if (parts.length >= 2) {
    return parts[0] + '_' + parts[1].substring(0, 8)
  }
  return key.substring(0, 12) + '...'
}

// Validate key format
export function validateKeyFormat(key: string): boolean {
  return key.startsWith('bee_') && key.length > 50
}

// Check if scope is in scopes array
export function hasScope(scopes: string[], scope: Scope): boolean {
  return scopes.includes(scope)
}

// Get scopes for permission level
export function getPermissionScopes(permissionLevel: string): string[] {
  switch (permissionLevel) {
    case 'read_only':
      return [
        SCOPES.MCP_SERVER_READ,
        SCOPES.MCP_RESOURCE_READ,
        SCOPES.MCP_TOOL_READ,
        SCOPES.MCP_PROMPT_READ,
        SCOPES.AGENT_READ,
        SCOPES.WORKSPACE_READ,
        SCOPES.DOCS_READ,
        SCOPES.BRAIN_READ,
      ]
    case 'build_sandbox':
      return [
        SCOPES.MCP_SERVER_READ,
        SCOPES.MCP_RESOURCE_READ,
        SCOPES.MCP_TOOL_READ,
        SCOPES.MCP_PROMPT_READ,
        SCOPES.MCP_TOOL_EXECUTE,
        SCOPES.AGENT_READ,
        SCOPES.AGENT_WRITE,
        SCOPES.WORKSPACE_READ,
        SCOPES.DOCS_READ,
        SCOPES.BRAIN_READ,
        SCOPES.BRAIN_WRITE,
      ]
    case 'create_drafts':
      return [
        SCOPES.MCP_SERVER_READ,
        SCOPES.MCP_SERVER_WRITE,
        SCOPES.MCP_RESOURCE_READ,
        SCOPES.MCP_RESOURCE_WRITE,
        SCOPES.MCP_TOOL_READ,
        SCOPES.MCP_TOOL_EXECUTE,
        SCOPES.MCP_PROMPT_READ,
        SCOPES.MCP_PROMPT_WRITE,
        SCOPES.AGENT_READ,
        SCOPES.AGENT_WRITE,
        SCOPES.WORKSPACE_READ,
        SCOPES.WORKSPACE_WRITE,
        SCOPES.DOCS_READ,
        SCOPES.DOCS_WRITE,
        SCOPES.BRAIN_READ,
        SCOPES.BRAIN_WRITE,
      ]
    case 'run_approved':
      return [
        SCOPES.MCP_SERVER_READ,
        SCOPES.MCP_RESOURCE_READ,
        SCOPES.MCP_TOOL_READ,
        SCOPES.MCP_TOOL_EXECUTE,
        SCOPES.MCP_PROMPT_READ,
        SCOPES.AGENT_READ,
        SCOPES.AGENT_EXECUTE,
        SCOPES.WORKSPACE_READ,
        SCOPES.DOCS_READ,
        SCOPES.BRAIN_READ,
      ]
    case 'admin':
      return Object.values(SCOPES)
    default:
      return []
  }
}

// Tool type display names
export const TOOL_TYPES = {
  opencode: 'OpenCode',
  claude_code: 'Claude Code',
  cursor: 'Cursor',
  windsurf: 'Windsurf',
  custom_cli: 'Custom CLI',
  internal_app: 'Internal App',
  other: 'Other',
} as const

// Permission level display names
export const PERMISSION_LEVELS = {
  read_only: 'Read only',
  build_sandbox: 'Build in sandbox',
  create_drafts: 'Create drafts',
  run_approved: 'Run approved agents',
  admin: 'Admin automation',
} as const

// Safety level display names
export const SAFETY_LEVELS = {
  strict: 'Strict',
  balanced: 'Balanced',
  trusted: 'Trusted',
} as const

// Scope display names for UI
export const SCOPE_DISPLAY: Record<string, string> = {
  [SCOPES.MCP_SERVER_READ]: 'Read MCP server info',
  [SCOPES.MCP_SERVER_WRITE]: 'Update MCP server config',
  [SCOPES.MCP_SERVER_ADMIN]: 'Manage MCP server',
  [SCOPES.MCP_RESOURCE_READ]: 'Read workspace resources',
  [SCOPES.MCP_RESOURCE_WRITE]: 'Write workspace resources',
  [SCOPES.MCP_TOOL_READ]: 'Read available tools',
  [SCOPES.MCP_TOOL_EXECUTE]: 'Execute tools in sandbox',
  [SCOPES.MCP_PROMPT_READ]: 'Read prompts',
  [SCOPES.MCP_PROMPT_WRITE]: 'Create/edit prompts',
  [SCOPES.AGENT_READ]: 'Read agents',
  [SCOPES.AGENT_WRITE]: 'Create/edit agents',
  [SCOPES.AGENT_EXECUTE]: 'Run agents',
  [SCOPES.WORKSPACE_READ]: 'Read workspace',
  [SCOPES.WORKSPACE_WRITE]: 'Update workspace',
  [SCOPES.DOCS_READ]: 'Read docs',
  [SCOPES.DOCS_WRITE]: 'Write docs',
  [SCOPES.BRAIN_READ]: 'Ask brain',
  [SCOPES.BRAIN_WRITE]: 'Add to brain',
}