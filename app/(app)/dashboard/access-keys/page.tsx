"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bot,
  CheckCircle2,
  Clipboard,
  Code2,
  FileKey2,
  LockKeyhole,
  Pause,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Provider = "OpenCode" | "Claude Code" | "Cursor" | "Windsurf" | "Custom CLI";
type AccessMode = "Read only" | "Build in sandbox" | "Create drafts" | "Run approved agents" | "Admin automation";
type SafetyMode = "Strict" | "Balanced" | "Trusted";

const existingKeys = [
  {
    name: "OpenCode Support Builder",
    provider: "OpenCode",
    scope: "Support Team",
    access: "Read + sandbox builds",
    lastUsed: "2 hours ago",
    expires: "May 30",
    status: "Active",
  },
  {
    name: "Claude Code Product Agent",
    provider: "Claude Code",
    scope: "Product Team",
    access: "Read docs + create drafts",
    lastUsed: "Yesterday",
    expires: "Jun 12",
    status: "Active",
  },
  {
    name: "Cursor Internal Docs Helper",
    provider: "Cursor",
    scope: "Whole Workspace",
    access: "Read-only",
    lastUsed: "Never",
    expires: "Jun 30",
    status: "Active",
  },
];

const activity = [
  "OpenCode searched Support KB for refund policy.",
  "OpenCode created draft tool: Customer Health Dashboard.",
  "OpenCode ran sandbox tests.",
  "OpenCode submitted tool for approval.",
];

export default function AccessKeysPage() {
  const [provider, setProvider] = useState<Provider>("OpenCode");
  const [scope, setScope] = useState("Support Team");
  const [mode, setMode] = useState<AccessMode>("Build in sandbox");
  const [safety, setSafety] = useState<SafetyMode>("Balanced");
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(true);

  const keyName = `${provider} ${scope.replace(" Team", "")} Builder`;
  const setupText = useMemo(() => buildSetupText(provider, scope, mode, safety, createdKey), [provider, scope, mode, safety, createdKey]);

  const createKey = () => {
    const random = crypto.getRandomValues(new Uint8Array(18));
    const suffix = Array.from(random, (byte) => byte.toString(16).padStart(2, "0")).join("");
    setCreatedKey(`beevr_${provider.toLowerCase().replaceAll(" ", "_")}_${suffix}`);
    setShowKey(true);
  };

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Badge variant="outline" className="mb-3">Developer Access</Badge>
          <h1 className="text-2xl font-bold text-foreground">Access Keys</h1>
          <p className="max-w-2xl text-muted-foreground">
            Connect coding agents, CLIs, and builders to this workspace safely. Create a key, copy setup docs, and keep risky actions behind approval.
          </p>
        </div>
        <Button onClick={() => document.getElementById("create-key")?.scrollIntoView({ behavior: "smooth" })}>
          <FileKey2 className="mr-2 h-4 w-4" />
          Create access key
        </Button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <main className="space-y-6">
          <section className="grid gap-4 md:grid-cols-3">
            {existingKeys.map((key) => (
              <div key={key.name} className="rounded-lg border border-border bg-card p-4">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-foreground">{key.name}</h2>
                    <p className="text-sm text-muted-foreground">Used by: {key.provider}</p>
                  </div>
                  <Badge variant="outline">{key.status}</Badge>
                </div>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>Scope: {key.scope}</p>
                  <p>Access: {key.access}</p>
                  <p>Last used: {key.lastUsed}</p>
                  <p>Expires: {key.expires}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button variant="outline" size="sm">View setup</Button>
                  <Button variant="outline" size="sm">
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                  <Button variant="outline" size="sm">
                    <Pause className="h-3 w-3" />
                  </Button>
                  <Button variant="outline" size="sm" className="text-destructive">
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </section>

          <section id="create-key" className="rounded-lg border border-border bg-card p-5">
            <div className="mb-5">
              <Badge variant="outline" className="mb-3">Create Key</Badge>
              <h2 className="text-xl font-semibold text-foreground">What will use this access key?</h2>
              <p className="text-sm text-muted-foreground">Beevr will generate setup docs for the tool you choose.</p>
            </div>

            <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {(["OpenCode", "Claude Code", "Cursor", "Windsurf", "Custom CLI"] as Provider[]).map((item) => (
                <ChoiceButton key={item} selected={provider === item} onClick={() => setProvider(item)} icon={item === "OpenCode" ? Terminal : item === "Claude Code" ? Bot : Code2} label={item} />
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <FieldGroup title="What should it access?">
                {["Whole Workspace", "Support Team", "Sales Team", "Product Team", "Support Knowledge Base", "Sandbox/demo data only"].map((item) => (
                  <ChoicePill key={item} selected={scope === item} onClick={() => setScope(item)} label={item} />
                ))}
              </FieldGroup>

              <FieldGroup title="What can it do?">
                {(["Read only", "Build in sandbox", "Create drafts", "Run approved agents", "Admin automation"] as AccessMode[]).map((item) => (
                  <ChoicePill key={item} selected={mode === item} onClick={() => setMode(item)} label={item} warning={item === "Admin automation"} />
                ))}
              </FieldGroup>
            </div>

            <div className="mt-6 rounded-lg bg-muted p-4">
              <h3 className="mb-3 font-medium text-foreground">Safety</h3>
              <div className="flex flex-wrap gap-2">
                {(["Strict", "Balanced", "Trusted"] as SafetyMode[]).map((item) => (
                  <ChoicePill key={item} selected={safety === item} onClick={() => setSafety(item)} label={item} warning={item === "Trusted"} />
                ))}
              </div>
              <div className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                <SafetyLine text="Expire this key automatically" />
                <SafetyLine text="Log every action" />
                <SafetyLine text="Block external messages" />
                <SafetyLine text="Block deleting data" />
                <SafetyLine text="Require approval before installing tools" />
                <SafetyLine text="Require approval before activating agents" />
              </div>
            </div>

            <div className="mt-6 rounded-lg border border-border p-4">
              <h3 className="mb-3 font-medium text-foreground">Access Key Summary</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <SummaryBlock title="Can do" items={["Ask the company brain", "Search approved docs", mode, "Submit tools for review"]} />
                <SummaryBlock title="Cannot do" items={["Send emails", "Delete docs", "Install tools without approval", "Activate agents without approval", "Access private/legal docs"]} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button onClick={createKey}>Create Key</Button>
                <Button variant="outline" asChild>
                  <Link href="/docs/access-keys">View docs</Link>
                </Button>
              </div>
            </div>
          </section>

          {createdKey && (
            <section className="rounded-lg border border-primary/40 bg-card p-5">
              <Badge className="mb-3">Workspace Access Key Created</Badge>
              <h2 className="text-xl font-semibold text-foreground">{keyName}</h2>
              <p className="mb-4 text-sm text-muted-foreground">
                Use this key to connect {provider} to this Beevr workspace. Only show the full key once.
              </p>
              <div className="mb-4 rounded-lg bg-muted p-4 font-mono text-sm">
                {showKey ? createdKey : "beevr_************************"}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => copy(createdKey)}>
                  <Clipboard className="mr-2 h-4 w-4" />
                  Copy API Key
                </Button>
                <Button variant="outline" onClick={() => copy(setupText)}>Copy {provider} Setup</Button>
                <Button variant="outline" asChild>
                  <Link href={provider === "OpenCode" ? "/docs/cli/opencode" : provider === "Claude Code" ? "/docs/cli/claude-code" : provider === "Cursor" ? "/docs/cli/cursor" : "/docs/quickstart"}>Open Docs</Link>
                </Button>
                <Button variant="ghost" onClick={() => setShowKey(false)}>Hide key</Button>
              </div>
            </section>
          )}
        </main>

        <aside className="space-y-6">
          <section className="rounded-lg border border-border bg-card p-4">
            <h2 className="mb-3 flex items-center gap-2 font-semibold text-foreground">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Permission Summary
            </h2>
            <p className="mb-4 text-sm text-muted-foreground">
              This key can read approved workspace context and build safely in sandbox. It cannot take live actions without approval.
            </p>
            <SummaryBlock title="Blocked by default" items={["External emails", "Deleting data", "Changing permissions", "Activating agents", "Installing tools", "Restricted docs"]} />
          </section>

          <section className="rounded-lg border border-border bg-card p-4">
            <h2 className="mb-3 flex items-center gap-2 font-semibold text-foreground">
              <LockKeyhole className="h-4 w-4 text-primary" />
              Setup Instructions
            </h2>
            <Tabs defaultValue="opencode">
              <TabsList className="grid grid-cols-3">
                <TabsTrigger value="opencode">OpenCode</TabsTrigger>
                <TabsTrigger value="claude">Claude</TabsTrigger>
                <TabsTrigger value="cursor">Cursor</TabsTrigger>
              </TabsList>
              <TabsContent value="opencode"><SetupBlock text={buildSetupText("OpenCode", scope, mode, safety, createdKey)} /></TabsContent>
              <TabsContent value="claude"><SetupBlock text={buildSetupText("Claude Code", scope, mode, safety, createdKey)} /></TabsContent>
              <TabsContent value="cursor"><SetupBlock text={buildSetupText("Cursor", scope, mode, safety, createdKey)} /></TabsContent>
            </Tabs>
          </section>

          <section className="rounded-lg border border-border bg-card p-4">
            <h2 className="mb-3 font-semibold text-foreground">Activity</h2>
            <div className="space-y-3">
              {activity.map((item) => (
                <div key={item} className="flex gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

function ChoiceButton({
  selected,
  onClick,
  icon: Icon,
  label,
}: {
  selected: boolean;
  onClick: () => void;
  icon: React.ElementType;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
        selected ? "border-primary bg-primary/10" : "border-border hover:border-primary hover:bg-muted"
      }`}
    >
      <Icon className="h-5 w-5 text-primary" />
      <span className="text-sm font-medium text-foreground">{label}</span>
    </button>
  );
}

function ChoicePill({
  selected,
  onClick,
  label,
  warning,
}: {
  selected: boolean;
  onClick: () => void;
  label: string;
  warning?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
        selected
          ? warning
            ? "border-warning bg-warning/20 text-foreground"
            : "border-primary bg-primary/10 text-foreground"
          : "border-border text-muted-foreground hover:border-primary hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );
}

function FieldGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-3 font-medium text-foreground">{title}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function SafetyLine({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2">
      <CheckCircle2 className="h-4 w-4 text-success" />
      <span>{text}</span>
    </div>
  );
}

function SummaryBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-foreground">{title}</p>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item} className="flex gap-2 text-sm text-muted-foreground">
            {title.startsWith("Cannot") || title.startsWith("Blocked") ? (
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            )}
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SetupBlock({ text }: { text: string }) {
  return (
    <div className="mt-3">
      <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-lg bg-muted p-3 text-xs text-muted-foreground">{text}</pre>
    </div>
  );
}

function buildSetupText(provider: Provider, scope: string, mode: AccessMode, safety: SafetyMode, key: string | null) {
  return `Use this Beevr workspace access key:

BEEVR_API_KEY=${key || "beevr_************************"}

Workspace:
Current Beevr workspace / ${scope}

Allowed:
- search approved docs
- ask the company brain
- ${mode.toLowerCase()}
- run sandbox tests
- submit tools and agents for review

Blocked:
- sending emails
- deleting docs
- changing permissions
- installing tools without approval
- activating agents without approval
- accessing private or restricted docs

Safety:
${safety}. All actions are logged. Live changes require Beevr approval.

Prompt for ${provider}:
You are connected to this Beevr workspace. Use Beevr to understand approved workspace knowledge, build safely in sandbox, run tests, and submit completed tools or agents for review. Do not send external messages, delete data, install tools, or activate agents unless Beevr explicitly says approval has been granted.`;
}
