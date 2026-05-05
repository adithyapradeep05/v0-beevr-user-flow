"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Database,
  Plus,
  RefreshCw,
  Settings,
  Unlink,
  Check,
  AlertCircle,
  Clock,
  FileText,
  Mail,
  MessageSquare,
  HardDrive,
  LayoutGrid,
  Zap,
  LineChart,
  GitBranch,
  Ticket,
  CreditCard,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface Source {
  id: string;
  type: "google" | "slack" | "notion";
  status: "active" | "error" | "disconnected";
  metadata: Record<string, unknown>;
  last_sync_at: string | null;
  sync_errors: number;
  created_at: string;
}

const sourceConfig: Record<
  string,
  {
    name: string;
    icon: React.ElementType;
    color: string;
    authUrl: string;
    syncUrl: string;
    description: string;
  }
> = {
  google: {
    name: "Google Drive & Gmail",
    icon: HardDrive,
    color: "bg-blue-500",
    authUrl: "/api/sources/google/auth",
    syncUrl: "/api/sources/google/sync",
    description: "Sync Drive files and Gmail emails",
  },
  slack: {
    name: "Slack",
    icon: MessageSquare,
    color: "bg-purple-500",
    authUrl: "/api/sources/slack/auth",
    syncUrl: "/api/sources/slack/sync",
    description: "Sync Slack channels and messages",
  },
  notion: {
    name: "Notion",
    icon: FileText,
    color: "bg-gray-800",
    authUrl: "/api/sources/notion/auth",
    syncUrl: "/api/sources/notion/sync",
    description: "Sync Notion pages and databases",
  },
  hubspot: {
    name: "HubSpot",
    icon: LayoutGrid,
    color: "bg-orange-500",
    authUrl: "",
    syncUrl: "",
    description: "CRM contacts, deals, and activities",
  },
  salesforce: {
    name: "Salesforce",
    icon: Zap,
    color: "bg-blue-600",
    authUrl: "",
    syncUrl: "",
    description: "CRM and sales pipeline data",
  },
  linear: {
    name: "Linear",
    icon: LineChart,
    color: "bg-indigo-500",
    authUrl: "",
    syncUrl: "",
    description: "Issues, projects, and roadmaps",
  },
};

export const dynamic = "force-dynamic";

export default function SourcesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [sources, setSources] = useState<Source[]>([]);
  const [syncingSource, setSyncingSource] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [connectingSource, setConnectingSource] = useState<string | null>(null);
  const supabase = createClient();

  // Show connection success/error messages
  useEffect(() => {
    const connected = searchParams.get("connected");
    const error = searchParams.get("error");

    if (connected) {
      console.log(`${connected} connected successfully`);
      router.replace("/dashboard/sources");
    }
    if (error) {
      console.error(`Connection error: ${error}`);
      router.replace("/dashboard/sources");
    }
  }, [searchParams, router]);

  const fetchSources = useCallback(async () => {
    try {
      const response = await fetch("/api/sources");
      if (response.ok) {
        const data = await response.json();
        setSources(data.sources || []);
      }
    } catch (error) {
      console.error("Failed to fetch sources:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSources();
  }, [fetchSources]);

  const handleConnect = async (sourceId: string) => {
    if (sourceId === "google" || sourceId === "slack" || sourceId === "notion") {
      setConnectingSource(sourceId);
      try {
        const response = await fetch(`/api/sources/${sourceId}/auth`);
        if (response.ok) {
          const { url } = await response.json();
          window.location.href = url;
        } else {
          console.error("Failed to get auth URL");
        }
      } catch (error) {
        console.error("Auth error:", error);
      } finally {
        setConnectingSource(null);
      }
    }
  };

  const handleSync = async (sourceId: string) => {
    setSyncingSource(sourceId);
    try {
      const response = await fetch(`/api/sources/${sourceId}/sync`, {
        method: "POST",
      });
      if (response.ok) {
        await fetchSources();
      }
    } catch (error) {
      console.error("Sync error:", error);
    } finally {
      setSyncingSource(null);
    }
  };

  const handleDisconnect = async (sourceId: string) => {
    try {
      const response = await fetch(`/api/sources?type=${sourceId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        await fetchSources();
      }
    } catch (error) {
      console.error("Disconnect error:", error);
    }
  };

  const formatLastSync = (dateString: string | null) => {
    if (!dateString) return "Never";
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    return `${diffDays} days ago`;
  };

  const getIcon = (type: string) => {
    const config = sourceConfig[type];
    return config?.icon || Database;
  };

  const getColor = (type: string) => {
    const config = sourceConfig[type];
    return config?.color || "bg-gray-500";
  };

  const getName = (type: string) => {
    const config = sourceConfig[type];
    return config?.name || type;
  };

  const connectedSourceTypes = sources.map((s) => s.type);
  const availableConnectors: Source["type"][] = ["google", "slack", "notion"];
  const comingSoonConnectors = ["hubspot", "salesforce", "linear"];

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Sources</h1>
          <p className="text-muted-foreground">
            Manage your connected data sources
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Connect source
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Connect a new source</DialogTitle>
              <DialogDescription>
                Choose a data source to connect to your workspace
              </DialogDescription>
            </DialogHeader>
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              {availableConnectors.map((sourceId) => {
                const config = sourceConfig[sourceId];
                const isConnected = connectedSourceTypes.includes(sourceId);
                const isConnecting = connectingSource === sourceId;

                return (
                  <button
                    key={sourceId}
                    onClick={() => !isConnected && handleConnect(sourceId)}
                    disabled={isConnected || isConnecting}
                    className={`flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${
                      isConnected
                        ? "border-primary/50 bg-primary/5 cursor-default"
                        : "border-border hover:border-primary hover:bg-muted/50"
                    }`}
                  >
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${config.color} text-white`}
                    >
                      {isConnecting ? (
                        <Loader2 className="h-6 w-6 animate-spin" />
                      ) : (
                        <config.icon className="h-6 w-6" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground">
                          {config.name}
                        </p>
                        {isConnected && (
                          <Badge variant="secondary" className="text-xs">
                            Connected
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {config.description}
                      </p>
                    </div>
                    {!isConnected && !isConnecting && (
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    )}
                  </button>
                );
              })}

              {comingSoonConnectors.map((sourceId) => {
                const config = sourceConfig[sourceId];
                return (
                  <button
                    key={sourceId}
                    disabled
                    className="flex items-center gap-4 p-4 rounded-xl border text-left transition-all border-border opacity-60 cursor-not-allowed"
                  >
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${config.color} text-white`}
                    >
                      <config.icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground">
                          {config.name}
                        </p>
                        <Badge variant="outline" className="text-xs">
                          Coming soon
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {config.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Connected Sources */}
      <div className="mb-12">
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Connected Sources
        </h2>
        {sources.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <Database className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">
                No sources connected yet. Connect your first source to get started.
              </p>
              <Dialog>
                <DialogTrigger asChild>
                  <Button>Connect a source</Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Connect a new source</DialogTitle>
                    <DialogDescription>
                      Choose a data source to connect to your workspace
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid sm:grid-cols-2 gap-4 mt-4">
                    {availableConnectors.map((sourceId) => {
                      const config = sourceConfig[sourceId];
                      return (
                        <button
                          key={sourceId}
                          onClick={() => handleConnect(sourceId)}
                          className="flex items-center gap-4 p-4 rounded-xl border text-left transition-all border-border hover:border-primary hover:bg-muted/50"
                        >
                          <div
                            className={`flex h-12 w-12 items-center justify-center rounded-xl ${config.color} text-white`}
                          >
                            <config.icon className="h-6 w-6" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-foreground">
                              {config.name}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {config.description}
                            </p>
                          </div>
                          <ExternalLink className="h-4 w-4 text-muted-foreground" />
                        </button>
                      );
                    })}
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {sources.map((source) => {
              const IconComponent = getIcon(source.type);
              const color = getColor(source.type);
              const name = getName(source.type);

              return (
                <Card key={source.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-xl ${color} text-white`}
                        >
                          <IconComponent className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground">
                            {name}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            {source.status === "error" ? (
                              <Badge
                                variant="outline"
                                className="text-destructive border-destructive/50"
                              >
                                <AlertCircle className="h-3 w-3 mr-1" />
                                {source.sync_errors} errors
                              </Badge>
                            ) : source.status === "active" ? (
                              <Badge
                                variant="outline"
                                className="text-success border-success/50"
                              >
                                <Check className="h-3 w-3 mr-1" />
                                Healthy
                              </Badge>
                            ) : (
                              <Badge variant="outline">
                                {source.status}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="p-3 rounded-lg bg-muted">
                        <div className="flex items-center gap-1 text-sm text-muted-foreground mb-1">
                          <Clock className="h-3 w-3" />
                          Last sync
                        </div>
                        <p className="text-sm font-medium text-foreground">
                          {formatLastSync(source.last_sync_at)}
                        </p>
                      </div>
                      <div className="p-3 rounded-lg bg-muted">
                        <div className="flex items-center gap-1 text-sm text-muted-foreground mb-1">
                          <Check className="h-3 w-3" />
                          Status
                        </div>
                        <p className="text-sm font-medium text-foreground capitalize">
                          {source.status}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleSync(source.type)}
                        disabled={syncingSource === source.type}
                      >
                        <RefreshCw
                          className={`h-3 w-3 mr-1 ${
                            syncingSource === source.type ? "animate-spin" : ""
                          }`}
                        />
                        {syncingSource === source.type ? "Syncing..." : "Re-sync"}
                      </Button>
                      <Button variant="outline" size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Settings
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDisconnect(source.type)}
                      >
                        <Unlink className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Available Integrations */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Available Integrations
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {["hubspot", "salesforce", "linear"].map((sourceId) => {
            const config = sourceConfig[sourceId];
            return (
              <Card key={sourceId} className="opacity-60">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-3">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${config.color} text-white`}
                    >
                      <config.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-foreground">
                          {config.name}
                        </h3>
                        <Badge variant="outline" className="text-xs">
                          Soon
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {config.description}
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="w-full" disabled>
                    Coming soon
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
