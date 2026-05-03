"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSearch,
  Filter,
  KeyRound,
  Lock,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const auditEvents = [
  {
    id: 1,
    action: "Source permissions reviewed",
    actor: "Alice Johnson",
    target: "Google Drive & Gmail",
    time: "12 minutes ago",
    status: "approved",
    icon: ShieldCheck,
  },
  {
    id: 2,
    action: "Member invited",
    actor: "You",
    target: "david@company.com",
    time: "2 hours ago",
    status: "success",
    icon: UserPlus,
  },
  {
    id: 3,
    action: "Agent approval policy changed",
    actor: "Carol Davis",
    target: "Support Triage Agent",
    time: "Yesterday",
    status: "review",
    icon: Lock,
  },
  {
    id: 4,
    action: "API key rotated",
    actor: "System",
    target: "Workspace integration key",
    time: "2 days ago",
    status: "success",
    icon: KeyRound,
  },
  {
    id: 5,
    action: "Failed sign-in blocked",
    actor: "Unknown",
    target: "admin@company.com",
    time: "4 days ago",
    status: "warning",
    icon: AlertTriangle,
  },
];

const getStatusClassName = (status: string) => {
  switch (status) {
    case "approved":
    case "success":
      return "text-success border-success/40";
    case "warning":
      return "text-warning border-warning/40";
    default:
      return "text-muted-foreground";
  }
};

export default function AuditPage() {
  return (
    <div className="flex-1 space-y-6 overflow-auto p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Audit Logs</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Review security, access, and compliance events across the workspace
          </p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Export
        </Button>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Input placeholder="Search audit logs..." className="max-w-xs" />
        <Button variant="outline" size="sm" className="w-full gap-2 sm:w-auto">
          <Filter className="h-4 w-4" />
          Filter
        </Button>
      </div>

      <div className="grid gap-3">
        {auditEvents.map((event) => {
          const Icon = event.icon;

          return (
            <Card key={event.id} className="border border-border bg-card">
              <CardContent className="flex items-center gap-4 py-4">
                <div className="rounded-lg bg-muted p-2 text-muted-foreground">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground">
                    {event.action}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {event.actor} on {event.target} - {event.time}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={getStatusClassName(event.status)}
                >
                  {event.status}
                </Badge>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border border-dashed border-border bg-muted/30">
        <CardContent className="flex items-center gap-3 py-5 text-sm text-muted-foreground">
          <CheckCircle2 className="h-5 w-5 text-success" />
          <span>
            Audit logging is enabled for workspace access, source syncs, agent
            approvals, and permission changes.
          </span>
          <FileSearch className="ml-auto hidden h-5 w-5 sm:block" />
        </CardContent>
      </Card>
    </div>
  );
}
