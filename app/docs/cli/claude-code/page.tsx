import { DocPage } from "@/components/docs/doc-page";
import { CodeBlock, Callout, InlineCode } from "@/components/docs/doc-components";

export default function ClaudeCodePage() {
  return (
    <DocPage
      title="Claude Code Setup"
      description="Configure Anthropic's Claude Code CLI to work with your Beevr workspace"
      previousHref="/docs/cli/opencode"
      previousLabel="OpenCode"
      nextHref="/docs/cli/cursor"
      nextLabel="Cursor"
    >
      <p className="text-lg text-muted-foreground mb-6">
        Claude Code is Anthropic's official CLI for Claude. You can extend it to work with Beevr
        for reading docs and creating agents.
      </p>

      <Callout type="info" title="Extension-based integration">
        Claude Code connects to Beevr through a custom extension. This gives you access to
        your company knowledge while using Claude Code's native interface.
      </Callout>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Installation</h2>
      <p className="text-muted-foreground mb-4">First, install Claude Code if you have not already:</p>

      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`# Install Claude Code via npm
npm install -g @anthropic-ai/claude-code

# Or use the official installer
# https://docs.anthropic.com/en/docs/claude-code/setup`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Installing the Beevr Extension</h2>
      <p className="text-muted-foreground mb-4">
        Install the Beevr extension for Claude Code:
      </p>

      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`# Install the Beevr Claude Code extension
claude code extension install beevr`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Configuration</h2>
      <p className="text-muted-foreground mb-4">
        Configure the Beevr extension by setting environment variables or using the setup command:
      </p>

      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`# Interactive setup
claude code extension setup beevr

# Or provide credentials directly
claude code extension configure beevr \\
  --workspace-id ws_your_workspace_id \\
  --access-key bee_your_key_here`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Using Beevr in Claude Code</h2>
      <p className="text-muted-foreground mb-4">
        Once configured, you can use Beevr commands within Claude Code sessions:
      </p>

      <CodeBlock
        filename="Claude Code Terminal"
        language="bash"
        code={`# In a Claude Code session, use the /beevr command
/Beevr query "What is our API rate limiting policy?"`}
      />

      <CodeBlock
        filename="Example Response"
        language="markdown"
        code={`📋 Beevr Query Results:

From your Beevr workspace (Acme Inc):

📄 API Documentation (Notion)
   Rate Limiting Policy:
   - Standard tier: 100 requests/minute
   - Enterprise tier: 1000 requests/minute
   - Burst limit: 150% of standard rate

Last updated: 1 month ago`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Available Commands</h2>

      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-foreground mb-2"><InlineCode>/beevr query</InlineCode></h3>
          <p className="text-muted-foreground text-sm">
            Ask a question about your company docs. Results include source citations.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-foreground mb-2"><InlineCode>/beevr agents list</InlineCode></h3>
          <p className="text-muted-foreground text-sm">
            List all available agents in your workspace.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-foreground mb-2"><InlineCode>/beevr agents run</InlineCode></h3>
          <p className="text-muted-foreground text-sm">
            Run a specific agent with your input.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-foreground mb-2"><InlineCode>/beevr docs search</InlineCode></h3>
          <p className="text-muted-foreground text-sm">
            Search for specific documents in your workspace.
          </p>
        </div>
      </div>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Environment Variables</h2>
      <p className="text-muted-foreground mb-4">
        For persistent configuration, add these to your shell profile:
      </p>

      <CodeBlock
        filename="~/.zshrc or ~/.bashrc"
        language="bash"
        code={`# Beevr Configuration for Claude Code
export BEEVR_WORKSPACE_ID=ws_your_workspace_id
export BEEVR_ACCESS_KEY=bee_your_key_here`}
      />

      <Callout type="tip" title="Use .env files for projects">
        For project-specific configuration, create a <InlineCode>.env.beevr</InlineCode> file
        in your project root. Claude Code will automatically load it when working in that directory.
      </Callout>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Example Workflows</h2>
      <p className="text-muted-foreground mb-4">
        Here is how you might use Claude Code with Beevr during a typical coding session:
      </p>

      <CodeBlock
        filename="Claude Code Session"
        language="bash"
        code={`$ claude

# You are in a code review session

> Review this PR against our coding standards

/Beevr docs search "coding standards"
# Returns your company's coding conventions from Beevr

/Analyze the PR changes

# Claude reviews using your Beevr docs as context
# Highlights deviations from company standards
# Suggests improvements based on your docs`}
      />

      <Callout type="info" title="Continuous learning">
        When you approve or reject Claude's suggestions, Beevr can learn from your feedback
        to improve future recommendations.
      </Callout>
    </DocPage>
  );
}
