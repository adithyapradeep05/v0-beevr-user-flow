"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  Bot,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Play,
  Settings,
  Shield,
  TerminalSquare,
  Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Agent {
  id: string;
  name: string;
  description: string | null;
  status: string;
  risk_level: string | null;
  config: {
    trigger?: { schedule?: string };
    dataSources?: string[];
    steps?: string[];
    prompt?: string;
  } | null;
  created_at: string;
  updated_at: string;
}

interface WorkflowRun {
  id: string;
  status: string;
  created_at: string;
  completed_at?: string | null;
  logs?: Array<Record<string, unknown>>;
  error?: string | null;
}

const validTabs = ["overview", "prd", "actions", "runs", "logs"] as const;

function getStatusBadge(status: string) {
  if (status === "active") {
    return (
      <Badge variant="outline" className="bg-success/20 text-success border-success/50">
        <CheckCircle2 className="h-3 w-3 mr-1" />
        Active
      </Badge>
    );
  }

  if (status === "draft") {
    return (
      <Badge variant="outline">
        <FileText className="h-3 w-3 mr-1" />
        Draft
      </Badge>
    );
  }

  return <Badge variant="outline">{status || "Unknown"}</Badge>;
}

function formatDate(value?: string | null) {
  if (!value) return "Not available";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export const dynamic = "force-dynamic";

export default function AgentDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const agentId = params.id;
  const [agent, setAgent] = useState<Agent | null>(null);
  const [runs, setRuns] = useState<WorkflowRun[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const requestedTab = new URLSearchParams(window.location.search).get("tab");
    setActiveTab(validTabs.find((tab) => tab === requestedTab) || "overview");
  }, [agentId]);

  useEffect(() => {
    const loadAgent = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const [agentResponse, runsResponse] = await Promise.all([
          fetch(`/api/agents/${agentId}`),
          fetch(`/api/agents/${agentId}/run`),
        ]);

        if (agentResponse.status === 401) {
          router.push("/login");
          return;
        }

        if (!agentResponse.ok) {
          throw new Error("Failed to load agent");
        }

        const agentData = await agentResponse.json();
        setAgent(agentData);

        if (runsResponse.ok) {
          const runData = await runsResponse.json();
          setRuns(Array.isArray(runData) ? runData : []);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load agent");
      } finally {
        setIsLoading(false);
      }
    };

    loadAgent();
  }, [agentId, router]);

  const handleRunAgent = async () => {
    setIsRunning(true);
    try {
      const response = await fetch(`/api/agents/${agentId}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: {}, context: {} }),
      });

      if (response.ok) {
        const run = await response.json();
        setRuns((previous) => [
          {
            id: run.run_id,
            status: run.status,
            created_at: new Date().toISOString(),
            logs: run.logs || [],
            error: run.error || null,
          },
          ...previous,
        ]);
        setActiveTab("runs");
        router.push(`/dashboard/agents/${agentId}?tab=runs`);
      }
    } finally {
      setIsRunning(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !agent) {
    return (
      <div className="p-6">
        <Button variant="ghost" asChild className="mb-4">
          <Link href="/dashboard/agents">
            <ArrowLeft className="h-4 w-4" />
            Agents
          </Link>
        </Button>
        <Card>
          <CardContent className="p-6 text-sm text-muted-foreground">
            {error || "Agent not found"}
          </CardContent>
        </Card>
      </div>
    );
  }

  const steps = agent.config?.steps || [];
  const dataSources = agent.config?.dataSources || [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/agents">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Bot className="h-5 w-5" />
              </div>
              <h1 className="text-2xl font-bold text-foreground">{agent.name}</h1>
              {getStatusBadge(agent.status)}
            </div>
            <p className="max-w-3xl text-muted-foreground">
              {agent.description || "No description provided yet."}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRunAgent} disabled={isRunning}>
            {isRunning ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            Run now
          </Button>
          <Button asChild>
            <Link href={`/dashboard/agents/${agent.id}/canvas`}>
              <Settings className="h-4 w-4" />
              Open canvas
            </Link>
          </Button>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          setActiveTab(value);
          router.push(`/dashboard/agents/${agentId}?tab=${value}`);
        }}
      >
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="prd">PRD</TabsTrigger>
          <TabsTrigger value="actions">Actions</TabsTrigger>
          <TabsTrigger value="runs">Runs</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 grid gap-4 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Zap className="h-4 w-4" />
                Trigger
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {agent.config?.trigger?.schedule || "Manual"}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="h-4 w-4" />
                Risk
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {agent.risk_level || "green"}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="h-4 w-4" />
                Updated
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {formatDate(agent.updated_at)}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="prd" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Product Requirements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <p>{agent.config?.prompt || agent.description || "PRD draft placeholder."}</p>
              <div className="space-y-2">
                {steps.length > 0 ? (
                  steps.map((step, index) => <p key={step}>{index + 1}. {step}</p>)
                ) : (
                  <p>Workflow requirements will appear here after planning.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="actions" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Activity className="h-4 w-4" />
                Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              {dataSources.length > 0 ? (
                dataSources.map((source) => <p key={source}>Read from {source}</p>)
              ) : (
                <p>No connected actions have been configured yet.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="runs" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Runs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {runs.length > 0 ? (
                runs.map((run) => (
                  <div key={run.id} className="flex items-center justify-between rounded-lg border border-border p-3 text-sm">
                    <span>{formatDate(run.created_at)}</span>
                    <Badge variant="outline">{run.status}</Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No runs yet.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TerminalSquare className="h-4 w-4" />
                Logs
              </CardTitle>
            </CardHeader>
            <CardContent>
              {runs[0]?.logs?.length ? (
                <pre className="overflow-auto rounded-lg bg-muted p-4 text-xs text-muted-foreground">
                  {JSON.stringify(runs[0].logs, null, 2)}
                </pre>
              ) : (
                <p className="text-sm text-muted-foreground">Run logs will appear here after the next run.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
