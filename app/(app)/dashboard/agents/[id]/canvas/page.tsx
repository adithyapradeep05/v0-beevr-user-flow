"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Play,
  Save,
  Zap,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Brain,
  GitBranch,
  Mail,
  MessageSquare,
  AlertTriangle,
  Pause,
  Settings,
  ChevronRight,
  Plus,
  MoreHorizontal,
  Trash2,
  Copy,
  GripVertical,
  ChevronDown,
  X,
  Loader2,
  Plug,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ComposioToolPicker } from "@/components/composio-tool-picker";

interface WorkflowNode {
  id: string;
  type: "trigger" | "query" | "reasoning" | "condition" | "action" | "approval" | "end" | "composio";
  name: string;
  description: string;
  status: "idle" | "running" | "success" | "error" | "skipped";
  risk: "green" | "blue" | "yellow" | "orange" | "red";
  config?: Record<string, unknown>;
}

interface AgentResponse {
  id: string;
  name: string;
  status: string;
  config?: {
    trigger?: { schedule?: string };
    dataSources?: string[];
    steps?: string[];
    prompt?: string;
  };
  nodes?: Array<{
    id: string;
    type: WorkflowNode["type"];
    name?: string;
    description?: string;
    status?: WorkflowNode["status"];
    risk?: WorkflowNode["risk"];
    config?: Record<string, unknown>;
  }>;
}

interface ComposioNodeConfig extends Record<string, unknown> {
  toolName?: string;
  connectionId?: string;
  parameters?: Record<string, unknown>;
  outputMapping?: Record<string, string>;
}

const initialNodes: WorkflowNode[] = [
  {
    id: "1",
    type: "trigger",
    name: "Schedule Trigger",
    description: "Every weekday at 9 AM",
    status: "idle",
    risk: "green",
  },
  {
    id: "2",
    type: "query",
    name: "Search Gmail",
    description: "Find support emails from last 24h",
    status: "idle",
    risk: "green",
  },
  {
    id: "3",
    type: "reasoning",
    name: "Detect Complaints",
    description: "Classify emails as complaints",
    status: "idle",
    risk: "blue",
  },
  {
    id: "4",
    type: "condition",
    name: "Check Urgency",
    description: "If urgency = high",
    status: "idle",
    risk: "green",
  },
  {
    id: "5",
    type: "reasoning",
    name: "Group by Theme",
    description: "Cluster complaints by topic",
    status: "idle",
    risk: "blue",
  },
  {
    id: "6",
    type: "action",
    name: "Post Slack Summary",
    description: "Post to #support channel",
    status: "idle",
    risk: "yellow",
  },
  {
    id: "7",
    type: "end",
    name: "End",
    description: "Workflow complete",
    status: "idle",
    risk: "green",
  },
];

const nodeLibrary = [
  { type: "trigger", name: "Trigger", items: ["Manual", "Schedule", "New email", "New Slack message", "Webhook"] },
  { type: "query", name: "Data Query", items: ["Search docs", "Search emails", "Query database", "Get Slack messages"] },
  { type: "reasoning", name: "Reasoning", items: ["Classify", "Summarize", "Extract", "Detect sentiment", "Score risk"] },
  { type: "condition", name: "Condition", items: ["If/else", "Switch", "Filter", "Match pattern"] },
  { type: "action", name: "Action", items: ["Draft email", "Send email", "Post Slack", "Create doc", "Update CRM"] },
  { type: "approval", name: "Approval", items: ["Human approval", "Manager approval", "Auto-approve if low risk"] },
  { type: "composio", name: "Composio", items: ["Send Gmail", "Read Emails", "Search Emails", "Create Jira Issue", "Update Issue", "Google Calendar Event", "Notion Page", "Google Sheets Row"] },
];

const getRiskColor = (risk: string) => {
  switch (risk) {
    case "green": return "bg-success/20 text-success border-success/50";
    case "blue": return "bg-info/20 text-info border-info/50";
    case "yellow": return "bg-warning/20 text-warning border-warning/50";
    case "orange": return "bg-orange-500/20 text-orange-600 border-orange-500/50";
    case "red": return "bg-destructive/20 text-destructive border-destructive/50";
    default: return "bg-muted text-muted-foreground";
  }
};

const getNodeIcon = (type: string) => {
  switch (type) {
    case "trigger": return <Zap className="h-4 w-4" />;
    case "query": return <Search className="h-4 w-4" />;
    case "reasoning": return <Brain className="h-4 w-4" />;
    case "condition": return <GitBranch className="h-4 w-4" />;
    case "action": return <Mail className="h-4 w-4" />;
    case "approval": return <AlertTriangle className="h-4 w-4" />;
    case "end": return <CheckCircle2 className="h-4 w-4" />;
    case "composio": return <Plug className="h-4 w-4" />;
    default: return <Settings className="h-4 w-4" />;
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case "success": return <CheckCircle2 className="h-4 w-4 text-success" />;
    case "running": return <Loader2 className="h-4 w-4 text-primary animate-spin" />;
    case "error": return <XCircle className="h-4 w-4 text-destructive" />;
    case "skipped": return <Pause className="h-4 w-4 text-muted-foreground" />;
    default: return <Clock className="h-4 w-4 text-muted-foreground" />;
  }
};

const getAgentStatusBadge = (status: string) => {
  switch (status) {
    case "active":
      return (
        <Badge variant="outline" className="bg-success/20 text-success border-success/50">
          Active
        </Badge>
      );
    case "paused":
      return (
        <Badge variant="outline" className="bg-warning/20 text-warning border-warning/50">
          Paused
        </Badge>
      );
    case "draft":
      return <Badge variant="outline">Draft</Badge>;
    default:
      return <Badge variant="outline">{status || "Unknown"}</Badge>;
  }
};

const isWorkflowNodeType = (type: string): type is WorkflowNode["type"] =>
  ["trigger", "query", "reasoning", "condition", "action", "approval", "end", "composio"].includes(type);

const isWorkflowNodeStatus = (status: string): status is WorkflowNode["status"] =>
  ["idle", "running", "success", "error", "skipped"].includes(status);

const isWorkflowNodeRisk = (risk: string): risk is WorkflowNode["risk"] =>
  ["green", "blue", "yellow", "orange", "red"].includes(risk);

export default function AgentCanvasPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const agentId = params.id;
  const [nodes, setNodes] = useState<WorkflowNode[]>(initialNodes);
  const [selectedNode, setSelectedNode] = useState<WorkflowNode | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isActivating, setIsActivating] = useState(false);
  const [agentName, setAgentName] = useState("Agent canvas");
  const [agentStatus, setAgentStatus] = useState("draft");
  const [showPromptEditor, setShowPromptEditor] = useState(false);
  const [prompt, setPrompt] = useState("Only include enterprise customers.");
  const [showComposioPicker, setShowComposioPicker] = useState(false);
  const [testLogs, setTestLogs] = useState<string[]>([
    "Ready to run a dry test.",
  ]);

  useEffect(() => {
    const loadAgent = async () => {
      try {
        const response = await fetch(`/api/agents/${agentId}`);

        if (response.status === 401) {
          router.push("/login");
          return;
        }

        if (!response.ok) return;

        const agent: AgentResponse = await response.json();
        setAgentName(agent.name || "Agent canvas");
        setAgentStatus(agent.status || "draft");
        setPrompt(agent.config?.prompt || "Only include enterprise customers.");

        if (agent.nodes?.length) {
          setNodes(
            agent.nodes.map((node) => ({
              id: node.id,
              type: isWorkflowNodeType(node.type) ? node.type : "action",
              name: node.name || node.type,
              description: node.description || "Configured workflow node",
              status: node.status && isWorkflowNodeStatus(node.status) ? node.status : "idle",
              risk: node.risk && isWorkflowNodeRisk(node.risk) ? node.risk : "green",
              config: node.config,
            }))
          );
        }
      } catch (error) {
        console.error("Failed to load agent:", error);
      }
    };

    loadAgent();
  }, [agentId, router]);

  const handleRunTest = async () => {
    setIsRunning(true);
    setTestLogs(["Started dry test."]);
    setNodes((prev) => prev.map((node) => ({ ...node, status: "idle" })));

    for (let i = 0; i < nodes.length; i++) {
      setNodes((prev) =>
        prev.map((n, idx) => ({
          ...n,
          status: idx < i ? "success" : idx === i ? "running" : "idle",
        }))
      );
      setTestLogs((prev) => [...prev, `Running ${nodes[i].name}`]);
      await new Promise((resolve) => setTimeout(resolve, 800));
      setNodes((prev) =>
        prev.map((n, idx) => ({
          ...n,
          status: idx <= i ? "success" : "idle",
        }))
      );
    }
    setTestLogs((prev) => [...prev, "Completed dry test."]);
    setIsRunning(false);
  };

  const handleActivate = async () => {
    setIsActivating(true);
    try {
      const response = await fetch(`/api/agents/${agentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "active" }),
      });

      if (response.ok) {
        setAgentStatus("active");
      }
    } finally {
      setIsActivating(false);
    }
  };

  const handleApplyPromptChange = () => {
    // Add a condition node after reasoning
    const newNode: WorkflowNode = {
      id: Date.now().toString(),
      type: "condition",
      name: "Enterprise Customer?",
      description: "Check if customer tier = enterprise",
      status: "idle",
      risk: "green",
    };

    const updatedNodes = [...nodes];
    const insertIndex = nodes.findIndex((n) => n.name === "Check Urgency");
    if (insertIndex !== -1) {
      updatedNodes.splice(insertIndex + 1, 0, newNode);
    }
    setNodes(updatedNodes);
    setShowPromptEditor(false);
  };

  const handleComposioNodeSelect = (item: string) => {
    const newNode: WorkflowNode = {
      id: Date.now().toString(),
      type: "composio",
      name: item,
      description: `Composio action: ${item}`,
      status: "idle",
      risk: "yellow",
      config: {
        toolName: item,
        parameters: {},
        outputMapping: {},
      } as ComposioNodeConfig,
    };
    setNodes((prev) => [...prev, newNode]);
    setSelectedNode(newNode);
    setShowComposioPicker(false);
  };

  const handleAddComposioNode = (item: string) => {
    setShowComposioPicker(true);
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-4 h-14 border-b border-border bg-card">
        <div className="flex items-center gap-4">
          <Link href={`/dashboard/agents/${agentId}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="font-semibold text-foreground">
              {agentName}
            </h1>
            {getAgentStatusBadge(agentStatus)}
            <Select defaultValue="v3">
              <SelectTrigger className="w-24 h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="v3">v3</SelectItem>
                <SelectItem value="v2">v2</SelectItem>
                <SelectItem value="v1">v1</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleRunTest} disabled={isRunning}>
            {isRunning ? (
              <>
                <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-1" />
                Test
              </>
            )}
          </Button>
          <Button variant="outline" size="sm">
            <Save className="h-4 w-4 mr-1" />
            Save
          </Button>
          <Button size="sm" onClick={handleActivate} disabled={agentStatus === "active" || isActivating}>
            {isActivating ? (
              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
            ) : (
              <Zap className="h-4 w-4 mr-1" />
            )}
            {agentStatus === "active" ? "Active" : "Activate"}
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-64 border-r border-border bg-card overflow-y-auto">
          <Tabs defaultValue="prompt" className="h-full flex flex-col">
            <TabsList className="grid grid-cols-2 m-3">
              <TabsTrigger value="prompt">Prompt</TabsTrigger>
              <TabsTrigger value="nodes">Nodes</TabsTrigger>
            </TabsList>

            <TabsContent value="prompt" className="flex-1 px-3 pb-3">
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">
                    Edit with natural language
                  </Label>
                  <Textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Only include enterprise customers."
                    className="mt-2 min-h-24"
                  />
                  <Button
                    size="sm"
                    className="w-full mt-2"
                    onClick={() => setShowPromptEditor(true)}
                  >
                    Apply change
                  </Button>
                </div>

                <div>
                  <Label className="text-sm font-medium">Data Access</Label>
                  <div className="mt-2 space-y-2">
                    {["Gmail support label", "Slack #support", "Support KB"].map(
                      (source) => (
                        <div
                          key={source}
                          className="flex items-center justify-between p-2 rounded-lg bg-muted"
                        >
                          <span className="text-sm">{source}</span>
                          <Switch defaultChecked />
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="nodes" className="flex-1 px-3 pb-3 overflow-y-auto">
              <div className="space-y-4">
                {nodeLibrary.map((category) => (
                  <div key={category.type}>
                    <Label className="text-xs text-muted-foreground uppercase tracking-wider">
                      {category.name}
                    </Label>
                    <div className="mt-2 space-y-1">
                      {category.items.map((item) => (
                        <button
                          key={item}
                          onClick={() => category.type === "composio" ? handleAddComposioNode(item) : undefined}
                          className={`w-full flex items-center gap-2 p-2 rounded-lg text-sm text-left hover:bg-muted transition-colors ${category.type === "composio" ? "text-primary" : ""}`}
                        >
                          {getNodeIcon(category.type)}
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </aside>

        {/* Main Canvas */}
        <main className="flex-1 overflow-auto p-8 bg-muted/30">
          <div className="max-w-lg mx-auto space-y-3">
            {nodes.map((node, index) => (
              <div key={node.id}>
                {/* Node Card */}
                <button
                  onClick={() => setSelectedNode(node)}
                  className={`w-full p-4 rounded-xl border-2 bg-card text-left transition-all hover:shadow-md ${
                    selectedNode?.id === node.id
                      ? "border-primary ring-2 ring-primary/20"
                      : "border-border hover:border-primary/50"
                  } ${node.status === "running" ? "ring-2 ring-primary/50" : ""} ${node.type === "composio" ? "border-primary/30 bg-primary/5" : ""}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${getRiskColor(node.risk)}`}>
                      {getNodeIcon(node.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">
                          {node.name}
                        </span>
                        {getStatusIcon(node.status)}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {node.description}
                      </p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(e) => e.stopPropagation()}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Play className="h-4 w-4 mr-2" />
                          Test this node
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Copy className="h-4 w-4 mr-2" />
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </button>

                {/* Connector */}
                {index < nodes.length - 1 && (
                  <div className="flex justify-center py-1">
                    <div className="flex flex-col items-center">
                      <div className="w-0.5 h-4 bg-border" />
                      <button className="p-1 rounded-full border border-dashed border-border hover:border-primary hover:bg-muted transition-colors">
                        <Plus className="h-3 w-3 text-muted-foreground" />
                      </button>
                      <div className="w-0.5 h-4 bg-border" />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </main>

        {/* Right Panel - Node Config */}
        {selectedNode && (
          <aside className="w-80 border-l border-border bg-card overflow-y-auto">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="font-semibold text-foreground">Configure Node</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSelectedNode(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="p-4 space-y-4">
              <div>
                <Label>Node name</Label>
                <Input defaultValue={selectedNode.name} className="mt-2" />
              </div>

              {selectedNode.type === "action" && (
                <>
                  <div>
                    <Label>Tone</Label>
                    <Select defaultValue="friendly">
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="friendly">Friendly</SelectItem>
                        <SelectItem value="concise">Concise</SelectItem>
                        <SelectItem value="formal">Formal</SelectItem>
                        <SelectItem value="founder">Founder-like</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Use sources</Label>
                    <div className="mt-2 space-y-2">
                      {["Sales Playbook", "Customer History", "Pricing FAQ"].map(
                        (source) => (
                          <div
                            key={source}
                            className="flex items-center justify-between p-2 rounded-lg bg-muted"
                          >
                            <span className="text-sm">{source}</span>
                            <Switch defaultChecked />
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Approval required</Label>
                    <Switch defaultChecked />
                  </div>
                </>
              )}

              {selectedNode.type === "composio" && (
                <>
                  <div>
                    <Label>Tool</Label>
                    <Input
                      value={(selectedNode.config as ComposioNodeConfig)?.toolName || ""}
                      readOnly
                      className="mt-2 bg-muted"
                      placeholder="Select a tool"
                    />
                  </div>

                  <div>
                    <Label>Connection</Label>
                    <Select defaultValue="default">
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="default">Default Account</SelectItem>
                        <SelectItem value="gmail">Gmail Account</SelectItem>
                        <SelectItem value="slack">Slack Workspace</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Parameters</Label>
                    <Textarea
                      defaultValue={JSON.stringify((selectedNode.config as ComposioNodeConfig)?.parameters || {}, null, 2)}
                      className="mt-2 font-mono text-xs h-32"
                      placeholder="{}"
                    />
                  </div>

                  <div>
                    <Label>Output Mapping</Label>
                    <Textarea
                      defaultValue={JSON.stringify((selectedNode.config as ComposioNodeConfig)?.outputMapping || {}, null, 2)}
                      className="mt-2 font-mono text-xs h-24"
                      placeholder="{}"
                    />
                  </div>

                  <div className="p-3 rounded-lg bg-muted space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">Test this tool</Label>
                      <Button variant="outline" size="sm" className="h-7 text-xs">
                        <Play className="h-3 w-3 mr-1" />
                        Run
                      </Button>
                    </div>
                  </div>
                </>
              )}

              <div>
                <Label>Fallback behavior</Label>
                <Select defaultValue="ask">
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ask">Ask user</SelectItem>
                    <SelectItem value="skip">Skip</SelectItem>
                    <SelectItem value="fail">Mark failed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-4 border-t border-border flex gap-2">
                <Button variant="outline" size="sm" className="flex-1">
                  <Play className="h-3 w-3 mr-1" />
                  Test node
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Bottom Panel - Logs */}
      <div className="h-48 border-t border-border bg-card">
        <Tabs defaultValue="logs" className="h-full flex flex-col">
          <div className="flex items-center justify-between px-4 py-2 border-b border-border">
            <TabsList className="h-8">
              <TabsTrigger value="logs" className="h-7 text-xs">Test Logs</TabsTrigger>
              <TabsTrigger value="output" className="h-7 text-xs">Output</TabsTrigger>
              <TabsTrigger value="history" className="h-7 text-xs">Run History</TabsTrigger>
            </TabsList>
            <Button variant="ghost" size="sm" className="h-7 text-xs">
              Clear
            </Button>
          </div>

          <TabsContent value="logs" className="flex-1 overflow-auto p-4 m-0">
            <div className="space-y-2 font-mono text-xs">
              {testLogs.map((log, index) => (
                <div
                  key={`${log}-${index}`}
                  className={index === testLogs.length - 1 && log.startsWith("Completed") ? "flex items-center gap-2 text-success" : "flex items-center gap-2 text-muted-foreground"}
                >
                  <span className="text-primary">{new Date().toLocaleTimeString()}</span>
                  {log.startsWith("Completed") && <CheckCircle2 className="h-3 w-3" />}
                  <span>{log}</span>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="output" className="flex-1 overflow-auto p-4 m-0">
            <pre className="text-xs text-muted-foreground">
              {JSON.stringify(
                {
                  complaints: [
                    { theme: "Onboarding delays", count: 6 },
                    { theme: "Billing confusion", count: 4 },
                    { theme: "Missing permissions", count: 3 },
                  ],
                  urgent: 2,
                  slackMessage: "Posted to #support",
                },
                null,
                2
              )}
            </pre>
          </TabsContent>

          <TabsContent value="history" className="flex-1 overflow-auto p-4 m-0">
            <div className="space-y-2">
              {[
                { time: "Today 9:00 AM", status: "success", duration: "4.2s" },
                { time: "Yesterday 9:00 AM", status: "success", duration: "3.8s" },
                { time: "Apr 28 9:00 AM", status: "success", duration: "4.1s" },
                { time: "Apr 27 9:00 AM", status: "error", duration: "2.1s" },
              ].map((run, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2 rounded-lg hover:bg-muted transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    {run.status === "success" ? (
                      <CheckCircle2 className="h-4 w-4 text-success" />
                    ) : (
                      <XCircle className="h-4 w-4 text-destructive" />
                    )}
                    <span className="text-sm">{run.time}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {run.duration}
                  </span>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Prompt Change Modal */}
      {showPromptEditor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>Proposed Change</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Add condition node after complaint detection:
              </p>
              <div className="p-4 rounded-lg bg-muted">
                <code className="text-sm">customer tier = enterprise</code>
              </div>
              <div className="flex gap-2">
                <Button onClick={handleApplyPromptChange} className="flex-1">
                  Apply change
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowPromptEditor(false)}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Composio Tool Picker */}
      <ComposioToolPicker
        open={showComposioPicker}
        onOpenChange={setShowComposioPicker}
        onSelectTool={handleComposioNodeSelect}
      />
    </div>
  );
}
