import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ClipboardList,
  Code2,
  FileKey2,
  LockKeyhole,
  Search,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

type DocPage = {
  title: string;
  description: string;
  sections: Array<{
    title: string;
    body: string;
    items?: string[];
  }>;
  prompt?: string;
  cta?: { label: string; href: string };
};

const docs: Record<string, DocPage> = {
  quickstart: {
    title: "Quickstart",
    description: "Create an access key, connect a CLI, build in sandbox, and submit for review.",
    sections: [
      {
        title: "Fastest path",
        body: "Use this flow when you want OpenCode, Claude Code, Cursor, or another builder to work safely with a Beevr workspace.",
        items: [
          "Go to Access Keys.",
          "Create a key for your CLI.",
          "Choose the workspace or team scope.",
          "Select Build in sandbox.",
          "Copy the setup instructions.",
          "Paste them into the CLI.",
          "Ask the CLI to build a tool or agent draft.",
          "Review the submitted result in Beevr approvals.",
        ],
      },
    ],
    cta: { label: "Create access key", href: "/dashboard/access-keys" },
  },
  "access-keys": {
    title: "Workspace Access Keys",
    description: "Access keys let coding agents, CLIs, and internal apps interact with a workspace safely.",
    sections: [
      {
        title: "What a key controls",
        body: "A key defines what knowledge can be read, what actions are allowed, when approval is required, and when the key expires.",
        items: [
          "Knowledge access: workspace, team, collection, docs, or sandbox data.",
          "Allowed actions: ask brain, search docs, build in sandbox, create drafts, run approved agents.",
          "Blocked actions: send emails, delete docs, activate agents, install tools, or access restricted docs.",
        ],
      },
    ],
    cta: { label: "Open Access Keys", href: "/dashboard/access-keys" },
  },
  "cli/opencode": {
    title: "Connect OpenCode",
    description: "Give OpenCode safe access to approved Beevr workspace context and sandbox building.",
    sections: [
      {
        title: "Recommended setup",
        body: "Create an OpenCode workspace key with Build in sandbox permissions. Paste the setup prompt into a new OpenCode session before asking it to build.",
      },
    ],
    prompt: `You are connected to the Beevr workspace using a workspace access key.

Use Beevr as the source of truth for approved company knowledge, docs, agents, and tool-building permissions.

Before building anything:
1. Check what Beevr data and actions are available.
2. Create a plan.
3. Build only inside sandbox.
4. Run tests.
5. Submit completed tools or agents for Beevr approval.

Do not send external messages, delete data, install tools, activate agents, or access restricted docs unless Beevr explicitly allows it.`,
    cta: { label: "Create OpenCode key", href: "/dashboard/access-keys" },
  },
  "cli/claude-code": {
    title: "Connect Claude Code",
    description: "Use Beevr as workspace-aware context while keeping live actions behind approval.",
    sections: [
      {
        title: "Claude Code flow",
        body: "Create a Beevr access key, select a workspace or team scope, choose Build in sandbox, then paste the setup into project context.",
      },
    ],
    prompt: `Use Beevr to understand this workspace before building.

First, check what knowledge and actions are available through the Beevr access key.
Then build a safe tool draft in sandbox.
Do not make live changes.
Submit the result to Beevr for review.`,
    cta: { label: "Create Claude Code key", href: "/dashboard/access-keys" },
  },
  "cli/cursor": {
    title: "Connect Cursor",
    description: "Use Beevr inside Cursor for approved docs, tool drafts, agent drafts, and dashboards.",
    sections: [
      {
        title: "Good uses",
        body: "Cursor can use Beevr as a workspace-aware context source for internal tools and agent drafts.",
        items: [
          "Understand company docs.",
          "Generate internal tools.",
          "Create Beevr tool drafts.",
          "Create agent drafts.",
          "Build dashboards on approved workspace data.",
        ],
      },
    ],
    cta: { label: "Create Cursor key", href: "/dashboard/access-keys" },
  },
  "building-tools": {
    title: "Build Tools In Sandbox",
    description: "A Beevr tool is a reusable capability for Brain chat, team spaces, agents, and approved CLI workflows.",
    sections: [
      {
        title: "Tool build flow",
        body: "Builders describe the tool, Beevr checks allowed workspace access, the CLI builds in sandbox, tests run, and the tool is submitted for admin review.",
        items: [
          "Describe tool.",
          "Check allowed workspace context.",
          "Build in sandbox.",
          "Run tests.",
          "Submit for approval.",
          "Install after approval.",
        ],
      },
    ],
    cta: { label: "Start with Access Keys", href: "/dashboard/access-keys" },
  },
  "building-tools/customer-health-dashboard": {
    title: "Build A Customer Health Dashboard",
    description: "Example guide for a dashboard that summarizes risk, complaints, promises, and next actions.",
    sections: [
      {
        title: "What it shows",
        body: "The dashboard uses approved Support context to show a source-backed customer health view.",
        items: [
          "Health score and risk level.",
          "Open complaints.",
          "Unresolved promises.",
          "Recommended next actions.",
          "Source-backed context.",
        ],
      },
    ],
    prompt: "Build a customer health dashboard using approved Beevr support context. Build only in sandbox and submit the completed tool for review.",
    cta: { label: "Create OpenCode key", href: "/dashboard/access-keys" },
  },
  agents: {
    title: "Agents",
    description: "Agents are Beevr workflows that perform repeated tasks with reviewable runs and logs.",
    sections: [
      {
        title: "What CLIs can do with agents",
        body: "With the right key, a CLI can inspect approved agents, run approved agents, create drafts, debug failed runs, and submit changes for review.",
        items: ["List approved agents.", "Run approved agents.", "Check run status.", "Inspect run output.", "Create agent drafts.", "Submit agent changes."],
      },
    ],
    cta: { label: "Open Agents", href: "/dashboard/agents" },
  },
  approvals: {
    title: "Approvals",
    description: "Beevr requires approval before risky changes go live.",
    sections: [
      {
        title: "Approval is required for",
        body: "The default safety model keeps live workspace changes under human review.",
        items: [
          "Installing tools.",
          "Activating agents.",
          "Sending external messages.",
          "Changing permissions.",
          "Accessing restricted data.",
          "Making live workspace changes.",
        ],
      },
    ],
    cta: { label: "Open Approvals", href: "/dashboard/approvals" },
  },
  "activity-logs": {
    title: "Activity Logs",
    description: "Every access key action is logged so admins can see what happened and why.",
    sections: [
      {
        title: "Admins can see",
        body: "Logs make external builders and coding agents transparent.",
        items: [
          "Which key was used.",
          "What data was accessed.",
          "What tool was built.",
          "What tests ran.",
          "What was submitted.",
          "What was blocked.",
        ],
      },
    ],
    cta: { label: "Open Activity", href: "/dashboard/activity" },
  },
  examples: {
    title: "Examples",
    description: "Ready-to-use ideas for safe tools and agents built on Beevr.",
    sections: [
      {
        title: "Starter examples",
        body: "Each example should be built in sandbox, tested, and submitted for approval before becoming available in the workspace.",
        items: [
          "Customer Health Dashboard.",
          "Support Reply Draft Tool.",
          "Sales Call Brief Generator.",
          "Complaint Watchdog Agent.",
          "Internal Search Assistant.",
          "Weekly Team Summary Runner.",
          "Product Feedback Analyzer.",
        ],
      },
    ],
    cta: { label: "Create access key", href: "/dashboard/access-keys" },
  },
};

const cards = [
  { title: "Start with an access key", href: "/docs/access-keys", icon: FileKey2 },
  { title: "Connect OpenCode", href: "/docs/cli/opencode", icon: Terminal },
  { title: "Connect Claude Code", href: "/docs/cli/claude-code", icon: Bot },
  { title: "Connect Cursor", href: "/docs/cli/cursor", icon: Code2 },
  { title: "Build your first tool", href: "/docs/building-tools", icon: ClipboardList },
  { title: "Submit for approval", href: "/docs/approvals", icon: ShieldCheck },
  { title: "Use Beevr agents", href: "/docs/agents", icon: Bot },
  { title: "Permissions and safety", href: "/docs/activity-logs", icon: LockKeyhole },
];

const nav = [
  ["Getting Started", [["Overview", "/docs"], ["Quickstart", "/docs/quickstart"], ["Create an access key", "/docs/access-keys"]]],
  ["CLI Setup", [["OpenCode", "/docs/cli/opencode"], ["Claude Code", "/docs/cli/claude-code"], ["Cursor", "/docs/cli/cursor"]]],
  ["Building On Beevr", [["Build tools", "/docs/building-tools"], ["Customer health dashboard", "/docs/building-tools/customer-health-dashboard"], ["Agents", "/docs/agents"]]],
  ["Access & Safety", [["Approvals", "/docs/approvals"], ["Activity logs", "/docs/activity-logs"], ["Examples", "/docs/examples"]]],
] as const;

export default async function DocsPage({ params }: { params: Promise<{ slug?: string[] }> }) {
  const { slug: slugParts } = await params;
  const slug = slugParts?.join("/") || "";
  const page = docs[slug];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
          <Link href="/" className="text-lg font-semibold text-foreground">Beevr Docs</Link>
          <Button asChild>
            <Link href="/dashboard/access-keys">Create access key</Link>
          </Button>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <DocsNav />
        </aside>

        <main>
          {!page ? <DocsHome /> : <DocArticle page={page} />}
        </main>
      </div>
    </div>
  );
}

function DocsNav() {
  return (
    <nav className="sticky top-6 space-y-5">
      {nav.map(([group, links]) => (
        <div key={group}>
          <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">{group}</p>
          <div className="space-y-1">
            {links.map(([label, href]) => (
              <Link key={href} href={href} className="block rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground">
                {label}
              </Link>
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

function DocsHome() {
  return (
    <div>
      <Badge variant="outline" className="mb-4">Developer Docs</Badge>
      <h1 className="mb-3 text-4xl font-bold tracking-tight text-foreground">Build on top of Beevr</h1>
      <p className="mb-6 max-w-3xl text-lg text-muted-foreground">
        Beevr lets coding agents, CLIs, and internal apps safely work with your company brain. Create an access key, connect your tool, build in sandbox, and submit changes for approval.
      </p>
      <div className="mb-8 flex max-w-2xl items-center gap-2 rounded-lg border border-border bg-card p-2">
        <Search className="ml-2 h-4 w-4 text-muted-foreground" />
        <Input className="border-0 shadow-none focus-visible:ring-0" placeholder="Search Beevr docs..." />
      </div>
      <div className="mb-8 flex flex-wrap gap-2">
        <Button asChild><Link href="/docs/quickstart">Get started</Link></Button>
        <Button variant="outline" asChild><Link href="/dashboard/access-keys">Create access key</Link></Button>
        <Button variant="outline" asChild><Link href="/docs/cli/opencode">Connect OpenCode</Link></Button>
        <Button variant="outline" asChild><Link href="/docs/examples">View examples</Link></Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.href} href={card.href} className="rounded-lg border border-border bg-card p-4 transition-colors hover:border-primary hover:bg-muted/40">
            <card.icon className="mb-4 h-5 w-5 text-primary" />
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold text-foreground">{card.title}</h2>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function DocArticle({ page }: { page: DocPage }) {
  return (
    <article className="max-w-3xl">
      <Badge variant="outline" className="mb-4">Guide</Badge>
      <h1 className="mb-3 text-4xl font-bold tracking-tight text-foreground">{page.title}</h1>
      <p className="mb-8 text-lg text-muted-foreground">{page.description}</p>
      <div className="space-y-8">
        {page.sections.map((section) => (
          <section key={section.title}>
            <h2 className="mb-2 text-xl font-semibold text-foreground">{section.title}</h2>
            <p className="text-muted-foreground">{section.body}</p>
            {section.items && (
              <ul className="mt-4 space-y-2">
                {section.items.map((item) => (
                  <li key={item} className="flex gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
      {page.prompt && (
        <div className="mt-8 rounded-lg border border-border bg-muted p-4">
          <p className="mb-2 text-sm font-medium text-foreground">Copyable setup prompt</p>
          <pre className="whitespace-pre-wrap text-sm text-muted-foreground">{page.prompt}</pre>
        </div>
      )}
      {page.cta && (
        <div className="mt-8">
          <Button asChild>
            <Link href={page.cta.href}>
              {page.cta.label}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      )}
    </article>
  );
}
