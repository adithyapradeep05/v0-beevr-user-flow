import { DocPage } from "@/components/docs/doc-page";
import { CodeBlock, Callout, Step, InlineCode } from "@/components/docs/doc-components";

export default function QuickstartPage() {
  return (
    <DocPage
      title="Quick Start"
      description="Get up and running with Beevr in under 5 minutes"
      nextHref="/docs/access-keys"
      nextLabel="Access Keys"
    >
      <p className="text-lg text-muted-foreground mb-8">
        This guide walks you through connecting your first coding agent to your Beevr workspace.
        By the end, you will have a working setup that can read docs, create agents, and manage approvals.
      </p>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Prerequisites</h2>
      <ul className="list-disc list-inside text-muted-foreground space-y-2 mb-8">
        <li>A Beevr account with workspace access</li>
        <li>One of: OpenCode, Claude Code, or Cursor installed</li>
        <li>Node.js 18+ (for some tools)</li>
      </ul>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Step 1: Get Your Access Key</h2>
      <p className="text-muted-foreground mb-4">
        Access keys authenticate your CLI tools to your Beevr workspace. You can create multiple keys
        for different agents.
      </p>
      <ol className="list-decimal list-inside text-muted-foreground space-y-2 mb-6">
        <li>Go to your workspace settings</li>
        <li>Navigate to <InlineCode>Access Keys</InlineCode> section</li>
        <li>Click <InlineCode>Create Access Key</InlineCode></li>
        <li>Give it a name like &quot;opencode-agent&quot;</li>
        <li>Copy the key - you will not be able to see it again</li>
      </ol>

      <Callout type="tip" title="Save your key securely">
        Store your access key in a secure place. You will need it for all CLI tool configurations.
        Consider using a password manager.
      </Callout>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Step 2: Configure Your CLI Tool</h2>
      <p className="text-muted-foreground mb-4">
        Choose your preferred coding agent and follow the setup instructions:
      </p>

      <CodeBlock
        filename="~/.config/opencode/config.yaml"
        language="yaml"
        code={`# OpenCode configuration
beevr:
  workspace: your-workspace-id
  access_key: bee_your_key_here
  # Optional: Set default workspace
  default_workspace: true`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Step 3: Test the Connection</h2>
      <p className="text-muted-foreground mb-4">
        Verify that your CLI tool can connect to Beevr by running a simple command:
      </p>

      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`# Test Beevr connection
$ opencode beevr status

✓ Connected to workspace: your-workspace-id
✓ Authenticated as: your-email@example.com
✓ Available tools: 12
✓ Pending approvals: 0`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Step 4: Explore Your Workspace</h2>
      <p className="text-muted-foreground mb-4">
        Once connected, your CLI tool can interact with your Beevr workspace. Try asking about your docs:
      </p>

      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`# Ask Beevr about your company docs
$ opencode beevr query "What onboarding process do we use for new hires?"

Based on your documents, Beevr found:

📄 Onboarding Guide v2 (Notion)
   - 3-step process: Setup, Training, First Week
   - HR contacts: Sarah (setup), Mike (training)
   - Last updated: 2 weeks ago

Would you like me to create an agent from this workflow?`}
      />

      <Callout type="info" title="What you can do now">
        With your CLI connected to Beevr, you can query company docs, create agents,
        manage approvals, and more - all from your terminal.
      </Callout>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Next Steps</h2>
      <ul className="list-disc list-inside text-muted-foreground space-y-2">
        <li><a href="/docs/access-keys" className="text-primary hover:underline">Learn about Access Keys</a> - Understand key management and security</li>
        <li><a href="/docs/agents" className="text-primary hover:underline">Agents</a> - Create AI agents that automate workflows</li>
        <li><a href="/docs/building-tools" className="text-primary hover:underline">Building Tools</a> - Extend Beevr with custom tools</li>
        <li><a href="/docs/approvals" className="text-primary hover:underline">Approvals</a> - Set up safety guardrails</li>
      </ul>
    </DocPage>
  );
}
