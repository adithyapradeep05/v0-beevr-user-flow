"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Copy,
  Check,
  Key,
  Bot,
  Clock,
  Shield,
  Activity,
  Trash2,
  AlertTriangle,
  ExternalLink,
  CheckCircle2,
  XCircle,
  FileText,
  ChevronRight,
  RotateCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface AccessKey {
  id: string;
  name: string;
  key_prefix: string;
  tool_type: string;
  scope: string;
  permission_level: string;
  safety_level: string;
  expires_at: string | null;
  is_active: boolean;
  last_used_at: string | null;
  usage_count: number;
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
  created_by_name: string | null;
  created_at: string;
}

interface ActivityLog {
  id: string;
  action: string;
  details: any;
  success: boolean;
  ip_address: string | null;
  created_at: string;
}

interface SetupInstructions {
  systemPrompt: string;
  env: string;
  apiCurl: string;
  mcpJson: string;
  notes: string[];
}

interface RotatedKey {
  full_key: string;
  key_prefix: string;
}

const toolTypeLabels: Record<string, string> = {
  opencode: "OpenCode",
  claude_code: "Claude Code",
  cursor: "Cursor",
  windsurf: "Windsurf",
  custom_cli: "Custom CLI",
  internal_app: "Internal App",
  other: "Other",
};

const permissionLevelLabels: Record<string, string> = {
  read_only: "Read only",
  build_sandbox: "Build in sandbox",
  create_drafts: "Create drafts",
  run_approved: "Run approved agents",
  admin: "Admin automation",
};

const safetyLevelColors: Record<string, string> = {
  strict: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  balanced: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  trusted: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
};

const setupInstructions: Record<string, { title: string; description: string; code?: string }[]> = {
  claude_code: [
    {
      title: "Set the API key",
      description: "Configure your Beevr API key in Claude Code:",
      code: `export BEEVR_API_KEY="sk_your_api_key_here"`,
    },
    {
      title: "Test the connection",
      description: "Run a quick test to verify authentication:",
      code: `beevr auth verify`,
    },
    {
      title: "Start using Beevr",
      description: "You can now use Beevr commands:",
      code: `beevr ask "What docs do we have about pricing?"`,
    },
  ],
  opencode: [
    {
      title: "Configure the API key",
      description: "Add your Beevr API key to OpenCode config:",
      code: `opencode config set beevr.api_key sk_your_api_key_here`,
    },
    {
      title: "Verify setup",
      description: "Test that OpenCode can connect to Beevr:",
      code: `opencode integrations status`,
    },
  ],
  cursor: [
    {
      title: "Add to Cursor",
      description: "Enter your API key in Cursor settings under AI Providers:",
      code: `API Key: sk_your_api_key_here`,
    },
    {
      title: "Enable Beevr integration",
      description: "Enable the Beevr MCP server in Cursor",
    },
  ],
};

export default function AccessKeyDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [key, setKey] = useState<AccessKey | null>(null);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [setup, setSetup] = useState<SetupInstructions | null>(null);
  const [rotatedKey, setRotatedKey] = useState<RotatedKey | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    if (params.id) {
      fetchKeyDetails();
    }
  }, [params.id]);

  async function fetchKeyDetails() {
    try {
      const res = await fetch(`/api/access-keys/${params.id}`);
      if (!res.ok) {
        if (res.status === 404) {
          toast.error("Access key not found");
          router.push("/dashboard/access-keys");
          return;
        }
        throw new Error("Failed to fetch");
      }
      const data = await res.json();
      setKey(data.key);
      setLogs(data.logs || []);
      setSetup(data.setup || null);
    } catch (error) {
      console.error("Error fetching key:", error);
      toast.error("Failed to load access key");
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleActive() {
    if (!key) return;
    try {
      const res = await fetch(`/api/access-keys/${key.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !key.is_active }),
      });
      if (!res.ok) throw new Error("Failed to update");
      setKey({ ...key, is_active: !key.is_active });
      toast.success(key.is_active ? "Access key disabled" : "Access key enabled");
    } catch (error) {
      toast.error("Failed to update access key");
    }
  }

  async function handleDelete() {
    if (!key) return;
    if (!confirm("Are you sure you want to delete this access key? This action cannot be undone.")) {
      return;
    }
    try {
      const res = await fetch(`/api/access-keys/${key.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success("Access key deleted");
      router.push("/dashboard/access-keys");
    } catch (error) {
      toast.error("Failed to delete access key");
    }
  }

  async function handleRotate() {
    if (!key) return;
    if (!confirm("Rotate this access key? Existing clients using the old key will stop working.")) {
      return;
    }

    try {
      const res = await fetch(`/api/access-keys/${key.id}/rotate`, { method: "POST" });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to rotate access key");
      }

      const data = await res.json();
      setRotatedKey({
        full_key: data.key.full_key,
        key_prefix: data.key.key_prefix,
      });
      setSetup(data.setup || null);
      await fetchKeyDetails();
      toast.success("Access key rotated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to rotate access key");
    }
  }

  function copyToClipboard(text: string, id: string) {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
    toast.success("Copied to clipboard");
  }

  function formatDate(dateString: string | null) {
    if (!dateString) return "Never";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (loading) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </div>
    );
  }

  if (!key) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <p>Access key not found.</p>
      </div>
    );
  }

  const legacyInstructions = setupInstructions[key.tool_type] || [
    {
      title: "Use your API key",
      description: "Use the API key with your tool:",
      code: `export BEEVR_API_KEY="${key.key_prefix}..."`,
    },
  ];

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/dashboard/access-keys"
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Access Keys
        </Link>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <Bot className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">{key.name}</h1>
              <p className="text-muted-foreground font-mono">{key.key_prefix}...</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {key.is_active ? (
              <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Active
              </Badge>
            ) : (
              <Badge variant="secondary">
                <XCircle className="h-3 w-3 mr-1" />
                Disabled
              </Badge>
            )}
            <Badge>{toolTypeLabels[key.tool_type] || key.tool_type}</Badge>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="setup">Setup</TabsTrigger>
          <TabsTrigger value="permissions">Permissions</TabsTrigger>
          <TabsTrigger value="usage">Usage</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
          <TabsTrigger value="danger" className="text-destructive">Danger Zone</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Key Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Name</span>
                  <span className="font-medium">{key.name}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Type</span>
                  <span className="font-medium">{toolTypeLabels[key.tool_type]}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Permission Level</span>
                  <span className="font-medium">{permissionLevelLabels[key.permission_level]}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Safety Level</span>
                  <Badge className={safetyLevelColors[key.safety_level]}>{key.safety_level}</Badge>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Scope</span>
                  <span className="font-medium capitalize">{key.scope.replace(/_/g, " ")}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Expires</span>
                  <span className="font-medium">{key.expires_at ? formatDate(key.expires_at) : "Never"}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Usage Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Total Uses</span>
                  <span className="font-medium">{key.usage_count}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Last Used</span>
                  <span className="font-medium">{formatDate(key.last_used_at)}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-muted-foreground">Created</span>
                  <span className="font-medium">{formatDate(key.created_at)}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Created By</span>
                  <span className="font-medium">{key.created_by_name || "Unknown"}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  onClick={() => copyToClipboard(key.key_prefix + "...", "prefix")}
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Key Prefix
                </Button>
                <Button variant="outline" asChild>
                  <Link href={`/dashboard/access-keys/${key.id}?tab=setup`}>
                    View Setup Instructions
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Setup Tab */}
        <TabsContent value="setup" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Setup Instructions for {toolTypeLabels[key.tool_type]}
              </CardTitle>
              <CardDescription>
                Follow these steps to connect your {toolTypeLabels[key.tool_type]} instance to Beevr
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {setup ? (
                <div className="space-y-5">
                  <SetupCodeBlock
                    title="System prompt for your AI tool"
                    code={setup.systemPrompt}
                    copied={copied}
                    copyId="system-prompt"
                    onCopy={copyToClipboard}
                  />
                  <SetupCodeBlock
                    title="Environment variables"
                    code={setup.env}
                    copied={copied}
                    copyId="env"
                    onCopy={copyToClipboard}
                  />
                  <SetupCodeBlock
                    title="Universal API smoke test"
                    code={setup.apiCurl}
                    copied={copied}
                    copyId="api-curl"
                    onCopy={copyToClipboard}
                  />
                  <SetupCodeBlock
                    title="MCP-style configuration"
                    code={setup.mcpJson}
                    copied={copied}
                    copyId="mcp-json"
                    onCopy={copyToClipboard}
                  />
                  <div className="rounded-lg border border-border p-4">
                    <h4 className="font-medium mb-2">Key summary</h4>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      {setup.notes.map((note) => (
                        <li key={note}>{note}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                legacyInstructions.map((instruction, index) => (
                  <div key={index} className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-medium">
                        {index + 1}
                      </div>
                      <h4 className="font-medium">{instruction.title}</h4>
                    </div>
                    <p className="text-sm text-muted-foreground ml-8">{instruction.description}</p>
                    {instruction.code && (
                      <div className="ml-8 relative">
                        <pre className="bg-muted p-4 rounded-lg text-sm font-mono overflow-x-auto">
                          {instruction.code}
                        </pre>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute top-2 right-2"
                          onClick={() => instruction.code && copyToClipboard(instruction.code, `code-${index}`)}
                        >
                          {copied === `code-${index}` ? (
                            <Check className="h-4 w-4" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    )}
                  </div>
                ))
              )}

              <div className="mt-6 p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-2">Your API Key</h4>
                <div className="flex items-center gap-2">
                  <code className="flex-1 p-3 bg-background rounded border font-mono text-sm">
                    {key.key_prefix}...
                  </code>
                  <Button
                    variant="outline"
                    onClick={() => copyToClipboard(key.key_prefix, "key")}
                  >
                    {copied === "key" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Full key is only shown once at creation. Contact admin if you need a new key.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Permissions Tab */}
        <TabsContent value="permissions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Permission Settings</CardTitle>
              <CardDescription>
                Configure what this access key can do in your workspace
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-medium text-sm uppercase text-muted-foreground">Capabilities</h4>
                <div className="space-y-3">
                  <PermissionRow
                    label="Read docs"
                    description="View and search through workspace documentation"
                    enabled={key.can_read_docs}
                  />
                  <PermissionRow
                    label="Ask Brain"
                    description="Query the workspace knowledge base"
                    enabled={key.can_ask_brain}
                  />
                  <PermissionRow
                    label="Build tools"
                    description="Create and modify automation tools"
                    enabled={key.can_build_tools}
                  />
                  <PermissionRow
                    label="Run agents"
                    description="Execute automation agents"
                    enabled={key.can_run_agents}
                  />
                  <PermissionRow
                    label="Submit approvals"
                    description="Approve or reject pending actions"
                    enabled={key.can_submit_approvals}
                  />
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t">
                <h4 className="font-medium text-sm uppercase text-muted-foreground">Safety Rules</h4>
                <div className="space-y-3">
                  <PermissionRow
                    label="Block external messages"
                    description="Prevent sending messages outside the workspace"
                    enabled={key.block_external_messages}
                  />
                  <PermissionRow
                    label="Block data deletion"
                    description="Prevent deletion of docs and data"
                    enabled={key.block_delete_data}
                  />
                  <PermissionRow
                    label="Require approval for tools"
                    description="Tool execution requires admin approval"
                    enabled={key.require_approval_tools}
                  />
                  <PermissionRow
                    label="Require approval for agents"
                    description="Agent execution requires admin approval"
                    enabled={key.require_approval_agents}
                  />
                  <PermissionRow
                    label="Log all actions"
                    description="Record all actions for audit trail"
                    enabled={key.log_all_actions}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Usage Tab */}
        <TabsContent value="usage" className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-4xl font-bold">{key.usage_count}</CardTitle>
                <CardDescription>Total Uses</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Since {formatDate(key.created_at)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-4xl font-bold">
                  {key.last_used_at ? formatDate(key.last_used_at) : "-"}
                </CardTitle>
                <CardDescription>Last Used</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {key.last_used_at ? "" : "Never used"}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-4xl font-bold capitalize">
                  {key.safety_level}
                </CardTitle>
                <CardDescription>Safety Level</CardDescription>
              </CardHeader>
              <CardContent>
                <Badge className={safetyLevelColors[key.safety_level]}>{key.safety_level}</Badge>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Usage History</CardTitle>
              <CardDescription>Recent activity with this access key</CardDescription>
            </CardHeader>
            <CardContent>
              {logs.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No activity yet</p>
              ) : (
                <div className="space-y-4">
                  {logs.slice(0, 10).map((log) => (
                    <div key={log.id} className="flex items-start gap-4 pb-4 border-b last:border-0">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-full ${log.success ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"}`}>
                        {log.success ? <Check className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{log.action}</p>
                        <p className="text-sm text-muted-foreground">{formatDate(log.created_at)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Activity Tab */}
        <TabsContent value="activity" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Activity Log</CardTitle>
              <CardDescription>Complete audit trail for this access key</CardDescription>
            </CardHeader>
            <CardContent>
              {logs.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No activity recorded</p>
              ) : (
                <div className="space-y-4">
                  {logs.map((log) => (
                    <div key={log.id} className="flex items-start gap-4 pb-4 border-b last:border-0">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                        <Activity className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{log.action}</p>
                          {log.success ? (
                            <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Success</Badge>
                          ) : (
                            <Badge variant="destructive">Failed</Badge>
                          )}
                        </div>
                        {log.details && Object.keys(log.details).length > 0 && (
                          <pre className="mt-2 text-xs bg-muted p-2 rounded overflow-x-auto">
                            {JSON.stringify(log.details, null, 2)}
                          </pre>
                        )}
                        <p className="text-sm text-muted-foreground mt-1">
                          {formatDate(log.created_at)}
                          {log.ip_address && ` • ${log.ip_address}`}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Danger Zone Tab */}
        <TabsContent value="danger" className="space-y-6">
          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="text-destructive flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Danger Zone
              </CardTitle>
              <CardDescription>
                These actions are irreversible. Proceed with caution.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div>
                  <p className="font-medium">{key.is_active ? "Disable" : "Enable"} Access Key</p>
                  <p className="text-sm text-muted-foreground">
                    {key.is_active
                      ? "Temporarily disable this key. You can re-enable it later."
                      : "Re-enable a previously disabled key."}
                  </p>
                </div>
                <Button
                  variant={key.is_active ? "outline" : "default"}
                  onClick={handleToggleActive}
                >
                  {key.is_active ? "Disable Key" : "Enable Key"}
                </Button>
              </div>

              <div className="space-y-3 p-4 border border-border rounded-lg">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">Rotate Access Key</p>
                    <p className="text-sm text-muted-foreground">
                      Generate a new secret and invalidate the existing one. The new key is shown once.
                    </p>
                  </div>
                  <Button variant="outline" onClick={handleRotate}>
                    <RotateCw className="h-4 w-4 mr-2" />
                    Rotate Key
                  </Button>
                </div>
                {rotatedKey && (
                  <div className="rounded-lg bg-muted p-3">
                    <p className="text-sm font-medium mb-2">New key, shown once</p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 rounded border bg-background p-2 text-sm font-mono break-all">
                        {rotatedKey.full_key}
                      </code>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyToClipboard(rotatedKey.full_key, "rotated-key")}
                      >
                        {copied === "rotated-key" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between p-4 border border-destructive/50 rounded-lg">
                <div>
                  <p className="font-medium">Delete Access Key</p>
                  <p className="text-sm text-muted-foreground">
                    Permanently delete this access key. This cannot be undone.
                  </p>
                </div>
                <Button variant="destructive" onClick={handleDelete}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Key
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SetupCodeBlock({
  title,
  code,
  copied,
  copyId,
  onCopy,
}: {
  title: string;
  code: string;
  copied: string | null;
  copyId: string;
  onCopy: (text: string, id: string) => void;
}) {
  return (
    <div className="space-y-2">
      <h4 className="font-medium">{title}</h4>
      <div className="relative">
        <pre className="bg-muted p-4 rounded-lg text-sm font-mono overflow-x-auto whitespace-pre-wrap">
          {code}
        </pre>
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-2 right-2"
          onClick={() => onCopy(code, copyId)}
        >
          {copied === copyId ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}

function PermissionRow({
  label,
  description,
  enabled,
}: {
  label: string;
  description: string;
  enabled: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <div>
        <p className="font-medium">{label}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Switch checked={enabled} disabled />
    </div>
  );
}
