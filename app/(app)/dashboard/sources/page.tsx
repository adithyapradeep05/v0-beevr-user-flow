"use client";

import { useState } from "react";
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

const connectedSources = [
  {
    id: "drive",
    name: "Google Drive",
    icon: HardDrive,
    color: "bg-blue-500",
    status: "connected",
    indexed: 156,
    lastSync: "10 minutes ago",
    errors: 0,
  },
  {
    id: "slack",
    name: "Slack",
    icon: MessageSquare,
    color: "bg-purple-500",
    status: "connected",
    indexed: 2340,
    lastSync: "5 minutes ago",
    errors: 0,
  },
  {
    id: "gmail",
    name: "Gmail",
    icon: Mail,
    color: "bg-red-500",
    status: "connected",
    indexed: 892,
    lastSync: "15 minutes ago",
    errors: 2,
  },
  {
    id: "notion",
    name: "Notion",
    icon: FileText,
    color: "bg-gray-800",
    status: "connected",
    indexed: 67,
    lastSync: "1 hour ago",
    errors: 0,
  },
];

const availableSources = [
  {
    id: "hubspot",
    name: "HubSpot",
    icon: LayoutGrid,
    color: "bg-orange-500",
    status: "available",
    description: "CRM contacts, deals, and activities",
  },
  {
    id: "salesforce",
    name: "Salesforce",
    icon: Zap,
    color: "bg-blue-600",
    status: "coming",
    description: "CRM and sales pipeline data",
  },
  {
    id: "linear",
    name: "Linear",
    icon: LineChart,
    color: "bg-indigo-500",
    status: "coming",
    description: "Issues, projects, and roadmaps",
  },
  {
    id: "jira",
    name: "Jira",
    icon: GitBranch,
    color: "bg-blue-700",
    status: "coming",
    description: "Issues and project tracking",
  },
  {
    id: "zendesk",
    name: "Zendesk",
    icon: Ticket,
    color: "bg-green-600",
    status: "coming",
    description: "Support tickets and customer data",
  },
  {
    id: "stripe",
    name: "Stripe",
    icon: CreditCard,
    color: "bg-purple-600",
    status: "coming",
    description: "Payment and subscription data",
  },
];

export default function SourcesPage() {
  const [syncingSource, setSyncingSource] = useState<string | null>(null);

  const handleSync = async (sourceId: string) => {
    setSyncingSource(sourceId);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setSyncingSource(null);
  };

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
              {[...connectedSources, ...availableSources].map((source) => {
                const isConnected = connectedSources.some(
                  (s) => s.id === source.id
                );
                const isAvailable = !isConnected && source.status === "available";

                return (
                  <button
                    key={source.id}
                    disabled={!isAvailable && isConnected}
                    className={`flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${
                      isConnected
                        ? "border-primary/50 bg-primary/5 cursor-default"
                        : isAvailable
                        ? "border-border hover:border-primary hover:bg-muted/50"
                        : "border-border opacity-60 cursor-not-allowed"
                    }`}
                  >
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${source.color} text-white`}
                    >
                      <source.icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground">
                          {source.name}
                        </p>
                        {isConnected && (
                          <Badge variant="secondary" className="text-xs">
                            Connected
                          </Badge>
                        )}
                        {source.status === "coming" && (
                          <Badge variant="outline" className="text-xs">
                            Coming soon
                          </Badge>
                        )}
                      </div>
                      {"description" in source && (
                        <p className="text-sm text-muted-foreground">
                          {source.description}
                        </p>
                      )}
                    </div>
                    {isAvailable && (
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    )}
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
        <div className="grid md:grid-cols-2 gap-4">
          {connectedSources.map((source) => (
            <Card key={source.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${source.color} text-white`}
                    >
                      <source.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">
                        {source.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        {source.errors > 0 ? (
                          <Badge
                            variant="outline"
                            className="text-destructive border-destructive/50"
                          >
                            <AlertCircle className="h-3 w-3 mr-1" />
                            {source.errors} errors
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="text-success border-success/50"
                          >
                            <Check className="h-3 w-3 mr-1" />
                            Healthy
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="p-3 rounded-lg bg-muted">
                    <p className="text-2xl font-bold text-foreground">
                      {source.indexed.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Items indexed
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mb-1">
                      <Clock className="h-3 w-3" />
                      Last sync
                    </div>
                    <p className="text-sm font-medium text-foreground">
                      {source.lastSync}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleSync(source.id)}
                    disabled={syncingSource === source.id}
                  >
                    <RefreshCw
                      className={`h-3 w-3 mr-1 ${
                        syncingSource === source.id ? "animate-spin" : ""
                      }`}
                    />
                    {syncingSource === source.id ? "Syncing..." : "Re-sync"}
                  </Button>
                  <Button variant="outline" size="sm">
                    <Settings className="h-3 w-3 mr-1" />
                    Settings
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                  >
                    <Unlink className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Available Sources */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Available Integrations
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {availableSources.map((source) => (
            <Card
              key={source.id}
              className={source.status === "coming" ? "opacity-60" : ""}
            >
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${source.color} text-white`}
                  >
                    <source.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-foreground">
                        {source.name}
                      </h3>
                      {source.status === "coming" && (
                        <Badge variant="outline" className="text-xs">
                          Soon
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {source.description}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  disabled={source.status === "coming"}
                >
                  {source.status === "coming" ? "Coming soon" : "Connect"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
