"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bot,
  Plus,
  Search,
  Filter,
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
  Calendar,
  Mail,
  MessageSquare,
  FileText,
  Eye,
  LayoutGrid,
  List,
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

const agents = [
  {
    id: "complaint-watchdog",
    name: "Customer Complaint Watchdog",
    description: "Detects customer complaints and posts urgent issues to Slack",
    team: "Support",
    trigger: "Daily at 9 AM",
    triggerType: "schedule",
    status: "active",
    lastRun: "2 hours ago",
    successRate: 98,
    approvals: 0,
    risk: "yellow",
  },
  {
    id: "sales-followup",
    name: "Sales Follow-Up Agent",
    description: "Finds leads with no reply and drafts follow-up emails",
    team: "Sales",
    trigger: "Every 4 hours",
    triggerType: "schedule",
    status: "active",
    lastRun: "1 hour ago",
    successRate: 95,
    approvals: 3,
    risk: "orange",
  },
  {
    id: "support-reply",
    name: "Support Reply Draft Agent",
    description: "Drafts customer support replies using knowledge base",
    team: "Support",
    trigger: "On new email",
    triggerType: "email",
    status: "active",
    lastRun: "30 minutes ago",
    successRate: 92,
    approvals: 2,
    risk: "orange",
  },
  {
    id: "weekly-summary",
    name: "Weekly Team Summary",
    description: "Summarizes Slack, docs, and email activity",
    team: "Founders",
    trigger: "Fridays at 5 PM",
    triggerType: "schedule",
    status: "active",
    lastRun: "3 days ago",
    successRate: 100,
    approvals: 0,
    risk: "yellow",
  },
  {
    id: "product-feedback",
    name: "Product Feedback Agent",
    description: "Clusters feature requests and bugs from customer feedback",
    team: "Product",
    trigger: "Daily at 6 PM",
    triggerType: "schedule",
    status: "paused",
    lastRun: "1 week ago",
    successRate: 88,
    approvals: 0,
    risk: "green",
  },
  {
    id: "promise-watchdog",
    name: "Promise Watchdog",
    description: "Tracks promises made to customers in emails",
    team: "Sales",
    trigger: "On new email",
    triggerType: "email",
    status: "draft",
    lastRun: "Never",
    successRate: 0,
    approvals: 0,
    risk: "green",
  },
];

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

const getTriggerIcon = (type: string) => {
  switch (type) {
    case "schedule":
      return <Calendar className="h-3 w-3" />;
    case "email":
      return <Mail className="h-3 w-3" />;
    case "slack":
      return <MessageSquare className="h-3 w-3" />;
    default:
      return <Zap className="h-3 w-3" />;
  }
};

export default function AgentsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredAgents = agents.filter((agent) => {
    const matchesSearch = agent.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || agent.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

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
          {viewMode === "grid" ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAgents.map((agent) => (
                <AgentCard key={agent.id} agent={agent} />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAgents.map((agent) => (
                <AgentListItem key={agent.id} agent={agent} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="active" className="mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAgents
              .filter((a) => a.status === "active")
              .map((agent) => (
                <AgentCard key={agent.id} agent={agent} />
              ))}
          </div>
        </TabsContent>

        <TabsContent value="drafts" className="mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAgents
              .filter((a) => a.status === "draft")
              .map((agent) => (
                <AgentCard key={agent.id} agent={agent} />
              ))}
          </div>
        </TabsContent>

        <TabsContent value="paused" className="mt-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAgents
              .filter((a) => a.status === "paused")
              .map((agent) => (
                <AgentCard key={agent.id} agent={agent} />
              ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AgentCard({ agent }: { agent: (typeof agents)[0] }) {
  return (
    <Link href={`/dashboard/agents/${agent.id}`}>
      <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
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
                <p className="text-xs text-muted-foreground">{agent.team}</p>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => e.preventDefault()}
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Play className="h-4 w-4 mr-2" />
                  Run now
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Eye className="h-4 w-4 mr-2" />
                  View logs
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

          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
            {agent.description}
          </p>

          <div className="flex items-center gap-2 mb-4">
            {getStatusBadge(agent.status)}
            <Badge variant="outline" className={getRiskColor(agent.risk)}>
              {agent.risk === "green" && "Low risk"}
              {agent.risk === "yellow" && "Medium risk"}
              {agent.risk === "orange" && "High risk"}
            </Badge>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-border text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              {getTriggerIcon(agent.triggerType)}
              <span>{agent.trigger}</span>
            </div>
            {agent.approvals > 0 && (
              <Badge
                variant="outline"
                className="bg-warning/20 text-warning border-warning/50"
              >
                {agent.approvals} pending
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function AgentListItem({ agent }: { agent: (typeof agents)[0] }) {
  return (
    <Link href={`/dashboard/agents/${agent.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer group">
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
                {agent.description}
              </p>
            </div>

            <div className="hidden md:flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                {getTriggerIcon(agent.triggerType)}
                <span>{agent.trigger}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                <span>{agent.lastRun}</span>
              </div>
              <Badge variant="outline" className={getRiskColor(agent.risk)}>
                {agent.risk}
              </Badge>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={(e) => e.preventDefault()}
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Play className="h-4 w-4 mr-2" />
                  Run now
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Eye className="h-4 w-4 mr-2" />
                  View logs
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
        </CardContent>
      </Card>
    </Link>
  );
}
