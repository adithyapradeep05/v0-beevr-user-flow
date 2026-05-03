"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  Database,
  FileSpreadsheet,
  Mail,
  MessageSquare,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Store,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

type BuildStage = "idle" | "needs-data" | "plan" | "building" | "ready" | "active";

const examples = [
  "Build a sales summary agent",
  "Create a customer complaint watcher",
  "Summarize last week's activity",
  "Build a revenue report agent",
  "Connect my data",
];

const samplePrompt =
  "Build an agent for my bookstore that sends me a summary of books sold last week and yesterday's revenue breakdown every morning.";

const buildLogs = [
  { label: "Cloud Build", text: "Starting Bookstore Sales Summary Agent." },
  { label: "Data", text: "Reading connected or sample bookstore sales data." },
  { label: "Mapping", text: "Detected book title, quantity, date, category, and revenue fields." },
  { label: "Planning", text: "Creating daily revenue summary workflow." },
  { label: "Testing", text: "Running test using yesterday's sales." },
  { label: "Result", text: "Generated sample bookstore summary." },
  { label: "Agent", text: "Ready for review." },
];

const previewLines = [
  ["Total revenue", "$1,284.50"],
  ["Books sold", "73"],
  ["Average order value", "$24.22"],
  ["Last week revenue", "$7,932.40"],
];

export default function DashboardPage() {
  const [request, setRequest] = useState("");
  const [stage, setStage] = useState<BuildStage>("idle");
  const [selectedSource, setSelectedSource] = useState<string | null>(null);

  const normalizedRequest = request.trim();
  const isBookstoreRequest = useMemo(() => {
    const lower = normalizedRequest.toLowerCase();
    return lower.includes("book") || lower.includes("revenue") || lower.includes("sold");
  }, [normalizedRequest]);

  const start = () => {
    if (!normalizedRequest) return;
    setStage(isBookstoreRequest ? "needs-data" : "plan");
  };

  const chooseSource = (source: string) => {
    setSelectedSource(source);
    setStage("plan");
  };

  const startBuild = () => {
    setStage("building");
    window.setTimeout(() => setStage("ready"), 1200);
  };

  const reset = () => {
    setRequest("");
    setSelectedSource(null);
    setStage("idle");
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-background">
      <div className="grid min-h-[calc(100vh-3.5rem)] lg:grid-cols-[minmax(0,1fr)_360px]">
        <main className="p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-4xl">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  What do you want Beevr to do?
                </h1>
                <p className="text-sm text-muted-foreground">
                  Describe the business outcome. Beevr handles the data, workflow, cloud build, test, and activation.
                </p>
              </div>
            </div>

            <section className="mb-6 rounded-lg border border-border bg-card p-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                <Input
                  value={request}
                  onChange={(event) => setRequest(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") start();
                  }}
                  placeholder={samplePrompt}
                  className="h-12"
                />
                <Button className="h-12 sm:w-36" onClick={start} disabled={!normalizedRequest}>
                  Build
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {examples.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => {
                      setRequest(example === "Build a revenue report agent" ? samplePrompt : example);
                      setStage("idle");
                    }}
                    className="rounded-full bg-muted px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </section>

            {stage === "idle" && (
              <div className="grid gap-4 md:grid-cols-3">
                <FlowCard
                  icon={Database}
                  title="Connect data"
                  text="Sales records, docs, messages, sheets, payments, or sample data."
                />
                <FlowCard
                  icon={Bot}
                  title="Build in cloud"
                  text="Beevr creates and hosts the agent without exposing cron, APIs, or schemas."
                />
                <FlowCard
                  icon={ShieldCheck}
                  title="Test safely"
                  text="Preview the output before activation. Risky actions require approval."
                />
              </div>
            )}

            {stage === "needs-data" && (
              <section className="rounded-lg border border-border bg-card p-5">
                <Badge variant="outline" className="mb-4">
                  Data needed
                </Badge>
                <h2 className="mb-2 text-xl font-semibold text-foreground">
                  I can build this, but I need one sales data source first.
                </h2>
                <p className="mb-5 text-sm text-muted-foreground">
                  How do you track bookstore sales? Pick the closest option and Beevr will infer the fields it needs.
                </p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    ["Shopify", Store],
                    ["Square", Store],
                    ["Stripe", Database],
                    ["Google Sheet", FileSpreadsheet],
                    ["CSV upload", Upload],
                    ["Database", Database],
                  ].map(([label, Icon]) => (
                    <button
                      key={String(label)}
                      type="button"
                      onClick={() => chooseSource(String(label))}
                      className="flex items-center gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:border-primary hover:bg-muted/50"
                    >
                      <Icon className="h-5 w-5 text-primary" />
                      <span className="font-medium text-foreground">{String(label)}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Button variant="outline" asChild>
                    <Link href="/dashboard/sources">Connect data source</Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href="/dashboard/docs/upload">Use uploaded file</Link>
                  </Button>
                  <Button onClick={() => chooseSource("Sample bookstore data")}>
                    Build with sample data first
                  </Button>
                </div>
              </section>
            )}

            {(stage === "plan" || stage === "building" || stage === "ready" || stage === "active") && (
              <section className="rounded-lg border border-border bg-card p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <Badge variant="outline" className="mb-2">
                      Agent Plan
                    </Badge>
                    <h2 className="text-xl font-semibold text-foreground">
                      Bookstore Sales Summary Agent
                    </h2>
                  </div>
                  <Badge className={stage === "active" ? "bg-success text-success-foreground" : ""}>
                    {stage === "active" ? "Live" : stage === "ready" ? "Ready for review" : "Draft"}
                  </Badge>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <PlanSection
                    title="Runs"
                    items={["Every morning at 8:00 AM", "Hosted by Beevr cloud", "Delivers to Beevr chat by default"]}
                  />
                  <PlanSection
                    title="Uses"
                    items={[
                      selectedSource || "Bookstore sales data",
                      "Book catalog or inferred book titles",
                      "Payment/order records when connected",
                    ]}
                  />
                  <PlanSection
                    title="Creates"
                    items={[
                      "Yesterday's revenue summary",
                      "Last week's books sold summary",
                      "Top books and category breakdown",
                    ]}
                  />
                  <PlanSection
                    title="Safety"
                    items={[
                      "Can read sales data",
                      "Cannot refund payments or modify orders",
                      "Cannot email customers without approval",
                    ]}
                  />
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  {stage === "plan" && (
                    <>
                      <Button onClick={startBuild}>
                        <Play className="mr-2 h-4 w-4" />
                        Build in Cloud
                      </Button>
                      <Button variant="outline">Change Schedule</Button>
                      <Button variant="outline">Change Output</Button>
                    </>
                  )}
                  {stage === "building" && (
                    <Button disabled>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      Building
                    </Button>
                  )}
                  {stage === "ready" && (
                    <>
                      <Button onClick={() => setStage("active")}>
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        Activate Agent
                      </Button>
                      <Button variant="outline" onClick={startBuild}>Test Again</Button>
                      <Button variant="outline" asChild>
                        <Link href="/dashboard/agents/new">Open advanced builder</Link>
                      </Button>
                    </>
                  )}
                  {stage === "active" && (
                    <>
                      <Button asChild>
                        <Link href="/dashboard/agents">View Agent</Link>
                      </Button>
                      <Button variant="outline">Ask follow-up</Button>
                      <Button variant="outline">Pause agent</Button>
                    </>
                  )}
                  <Button variant="ghost" onClick={reset}>Start over</Button>
                </div>
              </section>
            )}

            {(stage === "ready" || stage === "active") && <SamplePreview />}
          </div>
        </main>

        <aside className="border-t border-border bg-muted/30 p-4 lg:border-l lg:border-t-0 lg:p-6">
          <h2 className="mb-4 flex items-center gap-2 font-semibold text-foreground">
            <Clock className="h-4 w-4 text-primary" />
            Live Work
          </h2>
          <div className="space-y-3">
            {(stage === "building" || stage === "ready" || stage === "active" ? buildLogs : buildLogs.slice(0, 3)).map((log, index) => (
              <div key={`${log.label}-${index}`} className="rounded-lg border border-border bg-background p-3">
                <div className="mb-1 flex items-center gap-2">
                  <CheckCircle2 className={`h-4 w-4 ${stage === "idle" || stage === "needs-data" || stage === "plan" ? "text-muted-foreground" : "text-success"}`} />
                  <p className="text-sm font-medium text-foreground">{log.label}</p>
                </div>
                <p className="text-sm text-muted-foreground">{log.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 space-y-3">
            <SidePanel title="Incoming Data" icon={Database} items={["42 new orders synced", "3 inventory updates found", "1 payment source connected"]} />
            <SidePanel title="Cloud Builds" icon={Bot} items={["Bookstore Sales Summary Agent: testing", "Revenue Dashboard Tool: ready for review"]} />
            <SidePanel title="Agent Runs" icon={MessageSquare} items={["Daily Sales Summary completed", "Complaint Watchdog waiting approval"]} />
          </div>
        </aside>
      </div>
    </div>
  );
}

function FlowCard({
  icon: Icon,
  title,
  text,
}: {
  icon: React.ElementType;
  title: string;
  text: string;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <Icon className="mb-3 h-5 w-5 text-primary" />
        <h3 className="mb-1 font-semibold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground">{text}</p>
      </CardContent>
    </Card>
  );
}

function PlanSection({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-lg bg-muted p-4">
      <h3 className="mb-2 font-medium text-foreground">{title}</h3>
      <ul className="space-y-2 text-sm text-muted-foreground">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SamplePreview() {
  return (
    <section className="mt-6 rounded-lg border border-border bg-card p-5">
      <Badge variant="outline" className="mb-4">Sample Summary</Badge>
      <h2 className="mb-4 text-lg font-semibold text-foreground">Yesterday's Revenue</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {previewLines.map(([label, value]) => (
          <div key={label} className="rounded-lg bg-muted p-3">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-lg font-semibold text-foreground">{value}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div>
          <h3 className="mb-2 font-medium text-foreground">Top Books Sold Yesterday</h3>
          <ol className="space-y-2 text-sm text-muted-foreground">
            <li>1. Atomic Habits - 8 copies - $159.92</li>
            <li>2. The Alchemist - 6 copies - $83.94</li>
            <li>3. Fourth Wing - 5 copies - $149.95</li>
          </ol>
        </div>
        <div>
          <h3 className="mb-2 font-medium text-foreground">Revenue by Category</h3>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>Fiction: $482.10</p>
            <p>Self-help: $321.80</p>
            <p>Children's: $204.50</p>
            <p>Nonfiction: $276.10</p>
          </div>
        </div>
      </div>
      <p className="mt-5 rounded-lg bg-primary/10 p-3 text-sm text-foreground">
        Notable insight: Self-help books were up 18% compared with the previous week.
      </p>
    </section>
  );
}

function SidePanel({
  title,
  icon: Icon,
  items,
}: {
  title: string;
  icon: React.ElementType;
  items: string[];
}) {
  return (
    <div className="rounded-lg border border-border bg-background p-3">
      <h3 className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
        <Icon className="h-4 w-4 text-primary" />
        {title}
      </h3>
      <div className="space-y-1">
        {items.map((item) => (
          <p key={item} className="text-sm text-muted-foreground">{item}</p>
        ))}
      </div>
    </div>
  );
}
