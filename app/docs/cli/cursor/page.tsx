import { DocPage } from "@/components/docs/doc-page";
import { CodeBlock, Callout, InlineCode } from "@/components/docs/doc-components";

export default function CursorPage() {
  return (
    <DocPage
      title="Cursor Setup"
      description="Configure Cursor AI editor to work with your Beevr workspace"
      previousHref="/docs/cli/claude-code"
      previousLabel="Claude Code"
      nextHref="/docs/building-tools"
      nextLabel="Building Tools"
    >
      <p className="text-lg text-muted-foreground mb-6">
        Cursor is an AI-first code editor with powerful agent capabilities. Connect it to Beevr
        to access your company knowledge while coding.
      </p>

      <Callout type="info" title="Cursor Composer integration">
        Cursor's Composer feature can be extended with Beevr tools, allowing you to generate code
        that follows your company's patterns and standards.
      </Callout>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Installation</h2>
      <p className="text-muted-foreground mb-4">Download and install Cursor from cursor.com or using npm:</p>

      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`# Install Cursor via npm
npm install -g cursor-ai

# Or download from https://cursor.com`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Installing the Beevr Extension</h2>
      <p className="text-muted-foreground mb-4">
        Install the official Beevr extension for Cursor:
      </p>

      <CodeBlock
        filename="Terminal"
        language="bash"
        code={`# Open Cursor and press Cmd+Shift+P (Ctrl+Shift+P on Windows)
# Type "Extensions: Install Extensions"
# Search for "Beevr" and install

# Or via command line
cursor --install-extension beevr.beevr-extension`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Configuration</h2>
      <p className="text-muted-foreground mb-4">
        After installing the extension, configure your Beevr credentials:
      </p>

      <CodeBlock
        filename="Cursor Settings (JSON)"
        language="json"
        code={`{
  "beevr.workspaceId": "ws_your_workspace_id",
  "beevr.accessKey": "bee_your_key_here",
  "beevr.enabled": true,

  // Optional settings
  "beevr.autoCompleteDocs": true,
  "beevr.contextLevel": "workspace",
  "beevr.maxContextDocs": 10
}`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Using Beevr in Cursor</h2>
      <p className="text-muted-foreground mb-4">
        Once configured, Beevr features are available throughout Cursor:
      </p>

      <div className="space-y-6">
        <div>
          <h3 className="font-semibold text-foreground mb-2">Inline Documentation</h3>
          <p className="text-muted-foreground text-sm mb-2">
            Hover over any function to see relevant docs from Beevr:
          </p>
          <div className="p-4 rounded-lg border border-border bg-muted/30">
            <code className="text-sm">
              <span className="text-purple-600">function</span>{" "}
              <span className="text-blue-600">processPayment</span>
              <span className="text-foreground">(amount, customerId)</span>{" "}
              <span className="text-purple-600">{"{"}</span>
              <br />
              <span className="ml-4 text-muted-foreground">
                // Beevr: See payment processing docs for error handling
              </span>
            </code>
          </div>
        </div>

        <div>
          <h3 className="font-semibold text-foreground mb-2">Composer with Beevr</h3>
          <p className="text-muted-foreground text-sm mb-2">
            In Composer (Cmd+L), prefix your prompt with <InlineCode>@beevr</InlineCode> to include
            your company knowledge:
          </p>
          <CodeBlock
            filename="Cursor Composer"
            language="bash"
            code={`@beevr Create a new API endpoint for user authentication

# Beevr context: Your API uses JWT tokens with 1hr expiry
# Beevr context: Auth endpoints go in /api/auth/
# Beevr context: Use the validateToken utility from utils/auth.ts`}
          />
        </div>
      </div>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Cursor Rules for Beevr</h2>
      <p className="text-muted-foreground mb-4">
        Add Beevr context to your Cursor rules file for automatic context injection:
      </p>

      <CodeBlock
        filename=".cursor/rules/beevr.mdc"
        language="markdown"
        code={`---
name: Beevr Company Context
description: Inject company knowledge into Cursor responses
---

# Company Standards

## API Design
- RESTful endpoints under /api/
- Use JWT with 1 hour expiry
- Return standardized error format: {"error": "message", "code": "ERROR_CODE"}

## Code Style
- 2 space indentation
- PascalCase for components, camelCase for functions
- Follow the utils/ patterns for common operations

## Documentation
- JSDoc for all exported functions
- README.md for each module`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Available Features</h2>
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-lg border border-border">
          <h3 className="font-semibold text-foreground mb-2">Context Injection</h3>
          <p className="text-sm text-muted-foreground">
            Automatically include relevant docs when generating code
          </p>
        </div>
        <div className="p-4 rounded-lg border border-border">
          <h3 className="font-semibold text-foreground mb-2">Inline Hints</h3>
          <p className="text-sm text-muted-foreground">
            See Beevr doc hints while hovering functions
          </p>
        </div>
        <div className="p-4 rounded-lg border border-border">
          <h3 className="font-semibold text-foreground mb-2">Code Generation</h3>
          <p className="text-sm text-muted-foreground">
            Generate code matching your company's patterns
          </p>
        </div>
        <div className="p-4 rounded-lg border border-border">
          <h3 className="font-semibold text-foreground mb-2">Error Resolution</h3>
          <p className="text-sm text-muted-foreground">
            Get solutions based on your internal debugging docs
          </p>
        </div>
      </div>

      <Callout type="tip" title="Best for legacy code">
        Cursor with Beevr is especially powerful when working with established codebases.
        The context injection helps maintain consistency with existing patterns.
      </Callout>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Troubleshooting</h2>
      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-foreground mb-2">Extension not loading</h3>
          <p className="text-muted-foreground text-sm">
            Ensure Beevr extension is enabled in Cursor Settings {"->"} Extensions
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-foreground mb-2">Invalid credentials</h3>
          <p className="text-muted-foreground text-sm">
            Re-run the setup command: <InlineCode>cursor --reconfigure beevr</InlineCode>
          </p>
        </div>
      </div>
    </DocPage>
  );
}
