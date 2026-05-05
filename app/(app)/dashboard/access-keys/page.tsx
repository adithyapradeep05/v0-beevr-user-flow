"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Key,
  Plus,
  Copy,
  MoreHorizontal,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  Clock,
  Bot,
  ArrowLeft,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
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
  created_by_name: string | null;
  created_at: string;
  full_key?: string; // Only present when key is first created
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

export default function AccessKeysPage() {
  const [keys, setKeys] = useState<AccessKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [newKeyData, setNewKeyData] = useState<{
    id: string;
    name: string;
    key_prefix: string;
    full_key: string;
    tool_type: string;
    scope: string;
    permission_level: string;
    safety_level: string;
    expires_at: string | null;
    created_at: string;
    setup?: {
      systemPrompt: string;
      env: string;
      apiCurl: string;
      mcpJson: string;
      notes: string[];
    };
  } | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    tool_type: "claude_code",
    permission_level: "read_only",
    safety_level: "balanced",
    expires_in_days: "30",
  });

  useEffect(() => {
    fetchKeys();
  }, []);

  async function fetchKeys() {
    try {
      const res = await fetch("/api/access-keys");
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setKeys(data.keys || []);
    } catch (error) {
      console.error("Error fetching keys:", error);
      toast.error("Failed to load access keys");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateKey(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/access-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          tool_type: formData.tool_type,
          permission_level: formData.permission_level,
          safety_level: formData.safety_level,
          expires_in_days: parseInt(formData.expires_in_days) || 30,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to create key");
      }

      const data = await res.json();
      setNewKeyData({ ...data.key, setup: data.setup });
      setFormData({
        name: "",
        tool_type: "claude_code",
        permission_level: "read_only",
        safety_level: "balanced",
        expires_in_days: "30",
      });
      toast.success("Access key created successfully");
    } catch (error: any) {
      toast.error(error.message || "Failed to create access key");
    }
  }

  async function handleDeleteKey(id: string) {
    if (!confirm("Are you sure you want to delete this access key? This action cannot be undone.")) {
      return;
    }
    try {
      const res = await fetch(`/api/access-keys/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success("Access key deleted");
      fetchKeys();
    } catch (error) {
      toast.error("Failed to delete access key");
    }
  }

  async function handleToggleActive(id: string, currentState: boolean) {
    try {
      const res = await fetch(`/api/access-keys/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !currentState }),
      });
      if (!res.ok) throw new Error("Failed to update");
      toast.success(currentState ? "Access key disabled" : "Access key enabled");
      fetchKeys();
    } catch (error) {
      toast.error("Failed to update access key");
    }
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

  function formatRelativeTime(dateString: string | null) {
    if (!dateString) return "Never";
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return formatDate(dateString);
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Access Keys</h1>
          <p className="text-muted-foreground">
            Manage API keys for your workspace integrations
          </p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Access Key
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            {newKeyData ? (
              <>
                <DialogHeader>
                  <DialogTitle>Access Key Created</DialogTitle>
                  <DialogDescription>
                    Copy your access key now. You will not be able to see it again.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="p-4 bg-muted rounded-lg space-y-3">
                    <div>
                      <p className="text-sm font-medium mb-1">Access Key</p>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 p-2 bg-background rounded border font-mono text-sm break-all">
                          {newKeyData.full_key}
                        </code>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            navigator.clipboard.writeText(newKeyData.full_key);
                            toast.success("Copied to clipboard");
                          }}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {newKeyData.setup && (
                      <div>
                        <p className="text-sm font-medium mb-1">Setup Instructions</p>
                        <div className="space-y-2">
                          <CopyableSnippet
                            label="System prompt"
                            value={newKeyData.setup.systemPrompt}
                          />
                          <CopyableSnippet
                            label="Environment"
                            value={newKeyData.setup.env}
                          />
                          <CopyableSnippet
                            label="MCP config"
                            value={newKeyData.setup.mcpJson}
                          />
                        </div>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Name</p>
                        <p className="font-medium">{newKeyData.name}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Type</p>
                        <p className="font-medium">{toolTypeLabels[newKeyData.tool_type]}</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Store this key securely. It will not be shown again.
                  </p>
                </div>
                <DialogFooter>
                  <Button onClick={() => {
                    setNewKeyData(null);
                    setCreateOpen(false);
                    fetchKeys();
                  }}>
                    Done
                  </Button>
                </DialogFooter>
              </>
            ) : (
              <form onSubmit={handleCreateKey}>
                <DialogHeader>
                  <DialogTitle>Create Access Key</DialogTitle>
                  <DialogDescription>
                    Create a new API key for integrating with tools like Claude Code, Cursor, and OpenCode.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      placeholder="My API Key"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="tool_type">Tool Type</Label>
                    <Select
                      value={formData.tool_type}
                      onValueChange={(value) => setFormData({ ...formData, tool_type: value })}
                    >
                      <SelectTrigger id="tool_type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="opencode">OpenCode</SelectItem>
                        <SelectItem value="claude_code">Claude Code</SelectItem>
                        <SelectItem value="cursor">Cursor</SelectItem>
                        <SelectItem value="windsurf">Windsurf</SelectItem>
                        <SelectItem value="custom_cli">Custom CLI</SelectItem>
                        <SelectItem value="internal_app">Internal App</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="permission_level">Permission Level</Label>
                    <Select
                      value={formData.permission_level}
                      onValueChange={(value) => setFormData({ ...formData, permission_level: value })}
                    >
                      <SelectTrigger id="permission_level">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="read_only">Read only</SelectItem>
                        <SelectItem value="build_sandbox">Build in sandbox</SelectItem>
                        <SelectItem value="create_drafts">Create drafts</SelectItem>
                        <SelectItem value="run_approved">Run approved agents</SelectItem>
                        <SelectItem value="admin">Admin automation</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="safety_level">Safety Level</Label>
                    <Select
                      value={formData.safety_level}
                      onValueChange={(value) => setFormData({ ...formData, safety_level: value })}
                    >
                      <SelectTrigger id="safety_level">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="strict">Strict</SelectItem>
                        <SelectItem value="balanced">Balanced</SelectItem>
                        <SelectItem value="trusted">Trusted</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expires_in_days">Expires After (days)</Label>
                    <Input
                      id="expires_in_days"
                      type="number"
                      min="1"
                      max="365"
                      value={formData.expires_in_days}
                      onChange={(e) => setFormData({ ...formData, expires_in_days: e.target.value })}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    Create Key
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {/* Keys Table */}
      <Card>
        <CardHeader>
          <CardTitle>Workspace Access Keys</CardTitle>
          <CardDescription>
            Keys allow external tools and agents to interact with your Beevr workspace.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : keys.length === 0 ? (
            <div className="text-center py-12">
              <Key className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No access keys yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first access key to start integrating with tools.
              </p>
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Access Key
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Permissions</TableHead>
                  <TableHead>Safety</TableHead>
                  <TableHead>Last Used</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[70px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {keys.map((key) => (
                  <TableRow key={key.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                          <Bot className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <Link
                            href={`/dashboard/access-keys/${key.id}`}
                            className="font-medium hover:underline"
                          >
                            {key.name}
                          </Link>
                          <p className="text-xs text-muted-foreground font-mono">
                            {key.key_prefix}...
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {toolTypeLabels[key.tool_type] || key.tool_type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">
                        {permissionLevelLabels[key.permission_level] || key.permission_level}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge className={safetyLevelColors[key.safety_level]}>
                        {key.safety_level}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        {formatRelativeTime(key.last_used_at)}
                      </div>
                    </TableCell>
                    <TableCell>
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
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/dashboard/access-keys/${key.id}`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteKey(key.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function CopyableSnippet({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
    toast.success("Copied to clipboard");
  }

  return (
    <div className="relative rounded border bg-background">
      <div className="flex items-center justify-between border-b px-3 py-1.5">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={copy}>
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        </Button>
      </div>
      <pre className="max-h-28 overflow-auto p-3 text-xs whitespace-pre-wrap">{value}</pre>
    </div>
  );
}
