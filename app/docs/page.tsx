import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Key,
  Terminal,
  Bot,
  Wrench,
  CheckCircle2,
  Zap,
  Shield,
  Code2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link href="/" className="flex items-center gap-2 mb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 text-primary-foreground"
              >
                <path
                  d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"
                  fill="currentColor"
                  opacity="0.2"
                />
                <path
                  d="M12 6v6l4 2"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span className="text-xl font-semibold text-foreground">Beevr</span>
          </Link>
        </div>
      </div>

      {/* Hero */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <BookOpen className="h-4 w-4" />
            Developer Documentation
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-6">
            Build on top of Beevr
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-10">
            Use Beevr to give coding agents, CLIs, and internal apps safe access to workspace
            knowledge, cloud builds, approvals, and activity logs.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap gap-4 justify-center">
            <Link href="/docs/quickstart">
              <Button size="lg" className="text-base">
                Get started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/docs/access-keys">
              <Button size="lg" variant="outline" className="text-base">
                Create access key
              </Button>
            </Link>
            <Link href="/docs/cli/opencode">
              <Button size="lg" variant="outline" className="text-base">
                Connect OpenCode
              </Button>
            </Link>
            <Link href="/docs/examples/bookstore-sales-agent">
              <Button size="lg" variant="outline" className="text-base">
                View examples
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Navigation Cards */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-foreground mb-2">Get Started</h2>
          <p className="text-muted-foreground mb-8">
            Choose a topic to learn more about Beevr's developer features
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <DocCard
              href="/docs/quickstart"
              icon={<Zap className="h-6 w-6" />}
              title="Quick Start"
              description="Get up and running with Beevr in under 5 minutes"
            />
            <DocCard
              href="/docs/access-keys"
              icon={<Key className="h-6 w-6" />}
              title="Access Keys"
              description="Learn how API keys secure your workspace connections"
            />
            <DocCard
              href="/docs/building-tools"
              icon={<Wrench className="h-6 w-6" />}
              title="Building Tools"
              description="Create custom tools for your agents to use"
            />
            <DocCard
              href="/docs/agents"
              icon={<Bot className="h-6 w-6" />}
              title="Agents"
              description="Understand how AI agents work in Beevr"
            />
            <DocCard
              href="/docs/approvals"
              icon={<Shield className="h-6 w-6" />}
              title="Approvals"
              description="Set up approval flows for sensitive operations"
            />
            <DocCard
              href="/docs/cli/opencode"
              icon={<Terminal className="h-6 w-6" />}
              title="OpenCode CLI"
              description="Set up OpenCode to work with your workspace"
            />
            <DocCard
              href="/docs/cloud-builds"
              icon={<Zap className="h-6 w-6" />}
              title="Cloud Builds"
              description="Build, test, review, and activate in the cloud"
            />
            <DocCard
              href="/docs/examples/bookstore-sales-agent"
              icon={<Bot className="h-6 w-6" />}
              title="Bookstore Agent"
              description="Example daily revenue summary agent"
            />
            <DocCard
              href="/docs/activity-logs"
              icon={<Shield className="h-6 w-6" />}
              title="Activity Logs"
              description="Audit access key, approval, and agent activity"
            />
          </div>
        </div>
      </section>

      {/* CLI Setup Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-foreground mb-2">
            Connect Your Coding Agent
          </h2>
          <p className="text-muted-foreground mb-8">
            Set up Claude Code, Cursor, or OpenCode to work with your Beevr workspace
          </p>
          <div className="grid sm:grid-cols-3 gap-6">
            <CLICard
              name="OpenCode"
              description="A coding agent designed for software engineering tasks"
              href="/docs/cli/opencode"
              badge="Recommended"
            />
            <CLICard
              name="Claude Code"
              description="Anthropic's official CLI for Claude"
              href="/docs/cli/claude-code"
            />
            <CLICard
              name="Cursor"
              description="AI-first code editor with agent capabilities"
              href="/docs/cli/cursor"
            />
          </div>
        </div>
      </section>

      {/* Features Overview */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold text-foreground mb-8 text-center">
            Everything you need to build with Beevr
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureItem
              icon={<Code2 className="h-5 w-5" />}
              title="REST API"
              description="Full API access to all Beevr features"
            />
            <FeatureItem
              icon={<Bot className="h-5 w-5" />}
              title="Agent Builder"
              description="Visual workflow editor for building AI agents"
            />
            <FeatureItem
              icon={<Shield className="h-5 w-5" />}
              title="Security"
              description="Enterprise-grade security with approval flows"
            />
            <FeatureItem
              icon={<CheckCircle2 className="h-5 w-5" />}
              title="Webhooks"
              description="Get real-time notifications for workspace events"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4 text-primary-foreground"
              >
                <path
                  d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"
                  fill="currentColor"
                  opacity="0.2"
                />
                <path
                  d="M12 6v6l4 2"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <span className="text-sm text-muted-foreground">
              Beevr Documentation
            </span>
          </div>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link href="/docs/quickstart" className="hover:text-foreground">
              Docs
            </Link>
            <Link href="/docs/access-keys" className="hover:text-foreground">
              API Keys
            </Link>
            <Link href="/docs/cli/opencode" className="hover:text-foreground">
              CLI Setup
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function DocCard({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link href={href}>
      <Card className="h-full hover:border-primary/50 transition-colors cursor-pointer">
        <CardHeader>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-3">
            {icon}
          </div>
          <CardTitle className="text-lg">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
}

function CLICard({
  name,
  description,
  href,
  badge,
}: {
  name: string;
  description: string;
  href: string;
  badge?: string;
}) {
  return (
    <Link href={href}>
      <Card className="h-full hover:border-primary/50 transition-colors cursor-pointer">
        <CardHeader>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Terminal className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">{name}</CardTitle>
            </div>
            {badge && (
              <span className="text-xs font-medium px-2 py-1 rounded-full bg-primary/10 text-primary">
                {badge}
              </span>
            )}
          </div>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
}

function FeatureItem({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
        {icon}
      </div>
      <h3 className="font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
