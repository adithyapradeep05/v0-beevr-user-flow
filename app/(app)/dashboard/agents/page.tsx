"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bot,
  Plus,
  Search,
  MoreHorizontal,
  Play,
  Pause,
  Copy,
  Trash2,
  Settings,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Zap,
  FileText,
  Eye,
  LayoutGrid,
  List,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Agent {
  id: string;
  name: string;
  description: string | null;
  status: string;
  config: any;
  risk_level: string;
  template_id: string | null;
  created_at: string;
  updated_at: string;
  creator?: {
    id: string;
    first_name: string | null;
    last_name: string | null;
  };
}

const getRiskColor = (risk: string) => {
  switch (risk) {
    case "green":
      return "bg-success/20 text-success border-success/50";
    case "yellow":
      return "bg-warning/20 text-warning border-warning/50";
    case "orange":
      return "bg-orange-500/20 text-orange-600 border-orange-500/50";
    case "red":
      return "bg-destructive/20 text-destructive border-destructive/50";
    default:
      return "bg-muted text-muted-foreground";
  }
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case "active":
      return (
        <Badge variant="outline" className="bg-success/20 text-success border-success/50">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Active
        </Badge>
      );
    case "paused":
      return (
        <Badge variant="outline" className="bg-warning/20 text-warning border-warning/50">
          <Pause className="h-3 w-3 mr-1" />
          Paused
        </Badge>
      );
    case "draft":
      return (
        <Badge variant="outline">
          <FileText className="h-3 w-3 mr-1" />
          Draft
        </Badge>
      );
    case "failed":
      return (
        <Badge variant="outline" className="bg-destructive/20 text-destructive border-destructive/50">
          <XCircle className="h-3 w-3 mr-1" />
          Failed
        </Badge>
      );
    default:
      return null;
  }
};

export const dynamic = "force-dynamic";

export default function AgentsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [statusFilter, setStatusFilter] = useState("all");
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/agents");
      if (response.ok) {
        const data = await response.json();
        setAgents(data);
      } else if (response.status === 401) {
        router.push("/login");
      } else {
        setError("Failed to load agents");
      }
    } catch (err) {
      setError("Failed to load agents");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAgent = async (agentId: string) => {
    if (!confirm("Are you sure you want to delete this agent?")) return;
    try {
      const response = await fetch(`/api/agents/${agentId}`, { method: "DELETE" });
      if (response.ok) {
        setAgents(agents.filter((a) => a.id !== agentId));
      }
    } catch (err) {
      console.error("Failed to delete agent:", err);
    }
  };

  const handleRunAgent = async (agentId: string) => {
    try {
      const response = await fetch(`/api/agents/${agentId}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: {}, context: {} }),
      });
      if (response.ok) {
        const data = await response.json();
        alert(`Agent run started! Run ID: ${data.run_id}`);
      }
    } catch (err) {
      console.error("Failed to run agent:", err);
    }
  };

  const handleOpenAgent = (agent: Agent) => {
    router.push(getAgentHref(agent));
  };

  const handleOpenCanvas = (agentId: string) => {
    router.push(`/dashboard/agents/${agentId}/canvas`);
  };

  const handleOpenLogs = (agentId: string) => {
    router.push(`/dashboard/agents/${agentId}?tab=logs`);
  };

  const filteredAgents = agents.filter((agent) => {
    const matchesSearch = agent.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || agent.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Agents</h1>
          <p className="text-muted-foreground">
            View, create, and manage your AI agents
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/agents/templates">
            <Button variant="outline">
              <LayoutGrid className="h-4 w-4 mr-2" />
              Templates
            </Button>
          </Link>
          <Link href="/dashboard/agents/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Agent
            </Button>
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="all" className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <TabsList>
            <TabsTrigger value="all">All agents</TabsTrigger>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="drafts">Drafts</TabsTrigger>
            <TabsTrigger value="paused">Paused</TabsTrigger>
          </TabsList>

          <div className="flex gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search agents..."
                className="pl-9"
              />
            </div>
            <div className="flex border border-border rounded-lg">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 ${
                  viewMode === "grid"
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 ${
                  viewMode === "list"
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <TabsContent value="all" className="mt-6">
          {filteredAgents.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No agents yet. Create your first agent to get started.</p>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAgents.map((agent) => (
                <AgentCard
                  key={agent.id}
                  agent={agent}
                  onOpenAgent={handleOpenAgent}
                  onOpenCanvas={handleOpenCanvas}
                  onOpenLogs={handleOpenLogs}
                  onRunAgent={handleRunAgent}
                  onDeleteAgent={handleDeleteAgent}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAgents.map((agent) => (
                <AgentListItem
                  key={agent.id}
                  agent={agent}
                  onOpenAgent={handleOpenAgent}
                  onOpenCanvas={handleOpenCanvas}
                  onOpenLogs={handleOpenLogs}
                  onRunAgent={handleRunAgent}
                  onDeleteAgent={handleDeleteAgent}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="active" className="mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAgents
              .filter((a) => a.status === "active")
              .map((agent) => (
                <AgentCard
                  key={agent.id}
                  agent={agent}
                  onOpenAgent={handleOpenAgent}
                  onOpenCanvas={handleOpenCanvas}
                  onOpenLogs={handleOpenLogs}
                  onRunAgent={handleRunAgent}
                  onDeleteAgent={handleDeleteAgent}
                />
              ))}
          </div>
        </TabsContent>

        <TabsContent value="drafts" className="mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAgents
              .filter((a) => a.status === "draft")
              .map((agent) => (
                <AgentCard
                  key={agent.id}
                  agent={agent}
                  onOpenAgent={handleOpenAgent}
                  onOpenCanvas={handleOpenCanvas}
                  onOpenLogs={handleOpenLogs}
                  onRunAgent={handleRunAgent}
                  onDeleteAgent={handleDeleteAgent}
                />
              ))}
          </div>
        </TabsContent>

        <TabsContent value="paused" className="mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAgents
              .filter((a) => a.status === "paused")
              .map((agent) => (
                <AgentCard
                  key={agent.id}
                  agent={agent}
                  onOpenAgent={handleOpenAgent}
                  onOpenCanvas={handleOpenCanvas}
                  onOpenLogs={handleOpenLogs}
                  onRunAgent={handleRunAgent}
                  onDeleteAgent={handleDeleteAgent}
                />
              ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface AgentItemActions {
  onOpenAgent: (agent: Agent) => void;
  onOpenCanvas: (agentId: string) => void;
  onOpenLogs: (agentId: string) => void;
  onRunAgent: (agentId: string) => void;
  onDeleteAgent: (agentId: string) => void;
}

function getAgentHref(agent: Agent) {
  return agent.status === "draft"
    ? `/dashboard/agents/${agent.id}/canvas`
    : `/dashboard/agents/${agent.id}`;
}

function AgentCard({
  agent,
  onOpenAgent,
  onOpenCanvas,
  onOpenLogs,
  onRunAgent,
  onDeleteAgent,
}: { agent: Agent } & AgentItemActions) {
  return (
      <Card
        className="h-full hover:shadow-lg transition-shadow cursor-pointer group"
        role="button"
        tabIndex={0}
        onClick={() => onOpenAgent(agent)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenAgent(agent);
          }
        }}
      >
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors line-clamp-1">
                  {agent.name}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {agent.creator ? `${agent.creator.first_name || ""} ${agent.creator.last_name || ""}`.trim() || "Unknown" : "Unknown"}
                </p>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onRunAgent(agent.id);
                  }}
                >
                  <Play className="h-4 w-4 mr-2" />
                  Run now
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onOpenLogs(agent.id);
                  }}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View logs
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onOpenCanvas(agent.id);
                  }}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Edit canvas
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Copy className="h-4 w-4 mr-2" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onDeleteAgent(agent.id);
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
            {agent.description || "No description"}
          </p>

          <div className="flex items-center gap-2 mb-4">
            {getStatusBadge(agent.status)}
            <Badge variant="outline" className={getRiskColor(agent.risk_level || "green")}>
              {agent.risk_level === "green" && "Low risk"}
              {agent.risk_level === "yellow" && "Medium risk"}
              {agent.risk_level === "orange" && "High risk"}
              {(!agent.risk_level || agent.risk_level === "green") && "Low risk"}
            </Badge>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-border text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Zap className="h-3 w-3" />
              <span>{agent.config?.trigger?.schedule || "Manual"}</span>
            </div>
          </div>
        </CardContent>
      </Card>
  );
}

function AgentListItem({
  agent,
  onOpenAgent,
  onOpenCanvas,
  onOpenLogs,
  onRunAgent,
  onDeleteAgent,
}: { agent: Agent } & AgentItemActions) {
  return (
      <Card
        className="hover:shadow-md transition-shadow cursor-pointer group"
        role="button"
        tabIndex={0}
        onClick={() => onOpenAgent(agent)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenAgent(agent);
          }
        }}
      >
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
              <Bot className="h-5 w-5" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors">
                  {agent.name}
                </h3>
                {getStatusBadge(agent.status)}
              </div>
              <p className="text-sm text-muted-foreground truncate">
                {agent.description || "No description"}
              </p>
            </div>

            <div className="hidden md:flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Zap className="h-3 w-3" />
                <span>{agent.config?.trigger?.schedule || "Manual"}</span>
              </div>
              <Badge variant="outline" className={getRiskColor(agent.risk_level || "green")}>
                {agent.risk_level || "green"}
              </Badge>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onRunAgent(agent.id);
                  }}
                >
                  <Play className="h-4 w-4 mr-2" />
                  Run now
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onOpenLogs(agent.id);
                  }}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View logs
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onOpenCanvas(agent.id);
                  }}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Edit canvas
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Copy className="h-4 w-4 mr-2" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onDeleteAgent(agent.id);
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardContent>
      </Card>
  );
}
