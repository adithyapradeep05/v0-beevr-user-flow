"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Bot,
  Plus,
  Clock,
  Zap,
  Calendar,
  Webhook,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const agents = [
  {
    id: "customer-responder",
    name: "Customer Responder",
    description: "Responds to customer questions",
    status: "active" as const,
    triggerType: "Webhook",
    lastRun: "2 hours ago",
  },
  {
    id: "weekly-report",
    name: "Weekly Report Generator",
    description: "Sends weekly summaries",
    status: "draft" as const,
    triggerType: "Schedule",
    lastRun: "3 days ago",
  },
  {
    id: "lead-qualification",
    name: "Lead Qualification Bot",
    description: "Qualifies incoming leads",
    status: "running" as const,
    triggerType: "Webhook",
    lastRun: "30 min ago",
  },
];

const statusConfig = {
  active: {
    label: "Active",
    className: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    dotClassName: "bg-emerald-400",
  },
  draft: {
    label: "Draft",
    className: "bg-zinc-500/20 text-zinc-400 border-zinc-500/30",
    dotClassName: "bg-zinc-500",
  },
  running: {
    label: "Running",
    className: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    dotClassName: "bg-amber-400 animate-pulse",
  },
};

const triggerIcons = {
  Webhook: Webhook,
  Schedule: Calendar,
  Chat: Zap,
};

export default function AgentsPage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#0a0a0a" }}>
      {/* Top bar */}
      <div
        className="border-b px-6 py-4 flex items-center justify-between"
        style={{ borderColor: "#262626", backgroundColor: "#141414" }}
      >
        <div>
          <h1 className="text-2xl font-bold text-white">Agents</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Manage your AI agents
          </p>
        </div>
        <Link href="/dashboard/agents/new">
          <Button
            className="text-black font-medium"
            style={{ backgroundColor: "#f59e0b" }}
          >
            <Plus className="h-4 w-4 mr-2" />
            New Agent
          </Button>
        </Link>
      </div>

      {/* Agent cards grid */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {agents.map((agent) => {
            const status = statusConfig[agent.status];
            const TriggerIcon = triggerIcons[agent.triggerType as keyof typeof triggerIcons] || Zap;

            return (
              <Card
                key={agent.id}
                className="group cursor-pointer transition-all hover:scale-[1.02]"
                style={{ backgroundColor: "#1a1a1a", borderColor: "#262626" }}
              >
                <CardContent className="p-5">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-lg"
                        style={{ backgroundColor: "#f59e0b20" }}
                      >
                        <Bot className="h-5 w-5" style={{ color: "#f59e0b" }} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white group-hover:text-amber-400 transition-colors">
                          {agent.name}
                        </h3>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-zinc-400 mb-4 line-clamp-2">
                    {agent.description}
                  </p>

                  {/* Status and trigger */}
                  <div className="flex items-center gap-2 mb-4">
                    <Badge
                      variant="outline"
                      className={status.className}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full mr-2 ${status.dotClassName}`}
                      />
                      {status.label}
                    </Badge>
                    <Badge
                      variant="outline"
                      className="bg-zinc-800/50 text-zinc-300 border-zinc-700"
                    >
                      <TriggerIcon className="h-3 w-3 mr-1" />
                      {agent.triggerType}
                    </Badge>
                  </div>

                  {/* Footer */}
                  <div
                    className="flex items-center justify-between pt-3 border-t"
                    style={{ borderColor: "#262626" }}
                  >
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                      <Clock className="h-3 w-3" />
                      <span>{agent.lastRun}</span>
                    </div>
                    <Link href={`/dashboard/agents/${agent.id}/canvas`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-zinc-400 hover:text-white hover:bg-zinc-800"
                      >
                        View Canvas
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}