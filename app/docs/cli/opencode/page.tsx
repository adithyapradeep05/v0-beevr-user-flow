import { DocPage } from "@/components/docs/doc-page";
import { CodeBlock, Callout, Step, InlineCode } from "@/components/docs/doc-components";

export default function OpenCodePage() {
  return (
    <DocPage
      title="OpenCode CLI Setup"
      description="Configure OpenCode to work with your Beevr workspace"
      previousHref="/docs/access-keys"
      previousLabel="Access Keys"
      nextHref="/docs/cli/claude-code"
      nextLabel="Claude Code"
    >
      <p className="text-lg text-muted-foreground mb-6">
        OpenCode is a coding agent designed for software engineering tasks. It can connect to Beevr
        to read your company docs, create agents, and manage workflows.
      </p>

      <Callout type="tip" title="Recommended for most users">
        OpenCode is our recommended CLI tool for working with Beevr. It has built-in support
        for all Beevr features and is optimized for software engineering workflows.
      </Callout>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Installation</h2>
      <p className="text-muted-foreground mb-4">Install OpenCode using npm or download the binary:</p>

      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`# Using npm
npm install -g opencode

# Or download the binary for your platform
# https://github.com/beevr/opencode/releases`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Configuration</h2>
      <p className="text-muted-foreground mb-4">
        Create a configuration file at <InlineCode>~/.config/opencode/config.yaml</InlineCode>:
      </p>

      <CodeBlock
        filename="~/.config/opencode/config.yaml"
        language="yaml"
        code={`# Beevr Integration
beevr:
  # Your workspace ID (found in workspace settings)
  workspace: ws_your_workspace_id

  # Your access key from Beevr dashboard
  access_key: bee_your_key_here

  # Optional: Set as default workspace
  default_workspace: true

# OpenCode general settings
opencode:
  # Your preferred AI model
  model: claude-sonnet-4

  # Maximum tokens per response
  max_tokens: 4096`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Authentication</h2>
      <p className="text-muted-foreground mb-4">
        After configuring your access key, authenticate with Beevr:
      </p>

      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`$ opencode auth login

✓ Connected to Beevr workspace: your-workspace-id
✓ Authenticated as: developer@yourcompany.com
✓ Permissions: docs:read, agents:create, agents:execute

Your OpenCode CLI is now connected to Beevr!`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Key Commands</h2>
      <p className="text-muted-foreground mb-4">
        Here are the main commands for interacting with Beevr:
      </p>

      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`# Query your company docs
opencode beevr query "What is our deployment process?"

# List available agents
opencode beevr agents list

# Create an agent from a template
opencode beevr agents create --template code-review

# Run an agent
opencode beevr agents run my-agent --input "Review PR #123"

# Check pending approvals
opencode beevr approvals list

# Check connection status
opencode beevr status`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Using with Code Review</h2>
      <p className="text-muted-foreground mb-4">
        OpenCode can review pull requests using your company coding standards from Beevr:
      </p>

      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`$ opencode beevr review --pr https://github.com/company/repo/pull/123

📋 Running code review using Beevr...

Based on your coding standards (Beevr Docs):
- ✅ Follows naming conventions
- ⚠️ Missing error handling for network calls
- ❌ No unit tests for new function

Found 2 issues in /src/utils/auth.ts:
1. Line 45: Missing try-catch for external API call
2. Line 67: New function 'validateToken' has no test coverage

Would you like me to create issues for these findings?`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Environment Variables</h2>
      <p className="text-muted-foreground mb-4">
        You can also configure Beevr using environment variables:
      </p>

      <CodeBlock
        filename=".env"
        language="bash"
        code={`# Alternative to config file
BEEVR_WORKSPACE=ws_your_workspace_id
BEEVR_ACCESS_KEY=bee_your_key_here`}
      />

      <Callout type="info" title="Environment variable precedence">
        Environment variables take precedence over config file settings. This is useful for
        CI/CD pipelines or temporary configurations.
      </Callout>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Troubleshooting</h2>
      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-foreground mb-2">Connection refused</h3>
          <p className="text-muted-foreground text-sm">
            Verify your access key is valid: <InlineCode>opencode beevr status</InlineCode>
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-foreground mb-2">Permission denied</h3>
          <p className="text-muted-foreground text-sm">
            Check that your key has the required permissions in the Beevr dashboard.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-foreground mb-2">Workspace not found</h3>
          <p className="text-muted-foreground text-sm">
            Verify your workspace ID is correct in the config file.
          </p>
        </div>
      </div>
    </DocPage>
  );
}
