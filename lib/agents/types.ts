// Agent and Canvas node types

export interface AgentNode {
  id: string;
  type: NodeType;
  name: string;
  description: string;
  status: NodeStatus;
  risk: RiskLevel;
  config?: NodeConfig;
}

export type NodeType =
  | "trigger"
  | "query"
  | "reasoning"
  | "condition"
  | "action"
  | "approval"
  | "end"
  | "composio";

export type NodeStatus = "idle" | "running" | "success" | "error" | "skipped";

export type RiskLevel = "green" | "blue" | "yellow" | "orange" | "red";

// Composio-specific node configuration
export interface ComposioNodeConfig {
  // The Composio tool identifier (e.g., "GMAIL_SEND_EMAIL")
  toolName: string;
  // The connection/account ID to use for this tool
  connectionId?: string;
  // Tool parameters as key-value pairs
  parameters?: Record<string, unknown>;
  // Mapping of output fields to next node inputs
  outputMapping?: Record<string, string>;
  // Cached tool schema
  toolSchema?: ToolSchema;
}

export interface ToolSchema {
  name: string;
  slug: string;
  description: string;
  category: string;
  parameters: ToolParameter[];
}

export interface ToolParameter {
  name: string;
  type: string;
  description: string;
  required: boolean;
  default?: unknown;
}

// Generic node configuration
export interface NodeConfig {
  // For action nodes
  tone?: string;
  useSources?: string[];
  approvalRequired?: boolean;
  // For condition nodes
  condition?: string;
  // For reasoning nodes
  prompt?: string;
  // For composio nodes
  composio?: ComposioNodeConfig;
  // Fallback behavior
  fallbackBehavior?: "ask" | "skip" | "fail";
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  status: "active" | "inactive" | "draft";
  version: string;
  nodes: AgentNode[];
  edges: AgentEdge[];
  createdAt: string;
  updatedAt: string;
}

export interface AgentEdge {
  id: string;
  source: string;
  target: string;
  type: "default" | "conditional";
  condition?: string;
}

export interface Connection {
  id: string;
  name: string;
  tool: string;
  status: "active" | "expired" | "error";
  connectedAt: string;
}
