"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Brain,
  FileText,
  Database,
  Users,
  Bot,
  CheckSquare,
  ArrowRight,
  Sparkles,
  MessageSquare,
  TrendingUp,
  AlertTriangle,
  Calendar,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const suggestedQuestions = [
  "What happened this week?",
  "What are customers complaining about?",
  "Which customers are at risk?",
  "What changed in our pricing docs?",
  "What should go into our investor update?",
];

const suggestedAutomations = [
  {
    name: "Weekly Team Summary Agent",
    description: "Summarizes Slack, docs, and email activity",
    icon: Calendar,
  },
  {
    name: "Customer Complaint Watchdog",
    description: "Detects complaints and urgent issues",
    icon: AlertTriangle,
  },
  {
    name: "Sales Follow-Up Agent",
    description: "Finds leads with no reply and drafts follow-ups",
    icon: TrendingUp,
  },
  {
    name: "Product Feedback Agent",
    description: "Clusters feature requests and bugs",
    icon: MessageSquare,
  },
];

const recentActivity = [
  {
    text: "Animesh uploaded Sales Playbook v2",
    time: "2 minutes ago",
  },
  {
    text: "Support FAQ was indexed",
    time: "15 minutes ago",
  },
  {
    text: "Complaint Watchdog posted summary",
    time: "1 hour ago",
  },
  {
    text: "Sarah approved email draft",
    time: "2 hours ago",
  },
];

export default function DashboardPage() {
  const [question, setQuestion] = useState("");
  const [scope, setScope] = useState("workspace");

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
        <p className="text-muted-foreground">
          Here&apos;s what&apos;s happening in your workspace
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <StatCard
          icon={FileText}
          label="Docs indexed"
          value="124"
          href="/dashboard/docs"
        />
        <StatCard
          icon={Database}
          label="Sources connected"
          value="5"
          href="/dashboard/sources"
        />
        <StatCard
          icon={Users}
          label="Team spaces"
          value="4"
          href="/dashboard/teams"
        />
        <StatCard
          icon={Bot}
          label="Active agents"
          value="8"
          href="/dashboard/agents"
        />
        <StatCard
          icon={CheckSquare}
          label="Pending approvals"
          value="3"
          href="/dashboard/approvals"
          highlight
        />
        <StatCard
          icon={Brain}
          label="Brain status"
          value="Ready"
          href="/dashboard/brain"
        />
      </div>

      {/* Ask Beevr */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            Ask Beevr
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask anything about your company..."
                className="pr-12 h-12"
              />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                <Sparkles className="h-4 w-4" />
              </button>
            </div>
            <Select value={scope} onValueChange={setScope}>
              <SelectTrigger className="w-44 h-12">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="workspace">Whole workspace</SelectItem>
                <SelectItem value="sales">Sales</SelectItem>
                <SelectItem value="support">Support</SelectItem>
                <SelectItem value="product">Product</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Suggested questions */}
          <div className="mt-4 flex flex-wrap gap-2">
            {suggestedQuestions.map((q) => (
              <button
                key={q}
                onClick={() => setQuestion(q)}
                className="px-3 py-1.5 text-sm rounded-full bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Suggested Automations */}
        <Card>
          <CardHeader>
            <CardTitle>Suggested Automations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {suggestedAutomations.map((automation) => (
              <Link
                key={automation.name}
                href="/dashboard/agents/new"
                className="flex items-center gap-4 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors group"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <automation.icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground text-sm">
                    {automation.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {automation.description}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              </Link>
            ))}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Activity</CardTitle>
            <Link href="/dashboard/activity">
              <Button variant="ghost" size="sm">
                View all
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 pb-4 border-b border-border last:border-0 last:pb-0"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted shrink-0">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm text-foreground">{activity.text}</p>
                    <p className="text-xs text-muted-foreground">
                      {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  href,
  highlight,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  href: string;
  highlight?: boolean;
}) {
  return (
    <Link href={href}>
      <Card
        className={`hover:shadow-md transition-shadow ${
          highlight ? "border-warning bg-warning/5" : ""
        }`}
      >
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                highlight
                  ? "bg-warning/20 text-warning"
                  : "bg-primary/10 text-primary"
              }`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
