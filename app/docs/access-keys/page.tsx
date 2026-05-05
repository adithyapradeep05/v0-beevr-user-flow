import { DocPage } from "@/components/docs/doc-page";
import { CodeBlock, Callout, ParamsTable, InlineCode } from "@/components/docs/doc-components";

export default function AccessKeysPage() {
  return (
    <DocPage
      title="Access Keys"
      description="Learn how Workspace Access Keys connect AI tools to Beevr safely"
      previousHref="/docs/quickstart"
      previousLabel="Quick Start"
      nextHref="/docs/cli/opencode"
      nextLabel="OpenCode Setup"
    >
      <p className="text-lg text-muted-foreground mb-8">
        Workspace Access Keys are the secure way to connect CLI tools and coding agents to your Beevr workspace.
        Each key grants specific permissions and can be revoked at any time.
      </p>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">How Access Keys Work</h2>
      <p className="text-muted-foreground mb-4">
        When you create an access key, Beevr generates a unique token that authenticates your requests.
        This token is tied to your user account but scoped to the workspace where it was created.
      </p>

      <div className="grid sm:grid-cols-2 gap-6 my-8">
        <div className="p-6 rounded-lg border border-border">
          <h3 className="font-semibold text-foreground mb-2">Key Components</h3>
          <ul className="list-disc list-inside text-muted-foreground text-sm space-y-2">
            <li><InlineCode>key_prefix</InlineCode> - Public display prefix for the key</li>
            <li><InlineCode>bee_...</InlineCode> - Private token used for auth (shown once)</li>
            <li><InlineCode>workspace_id</InlineCode> - Which workspace this key accesses</li>
            <li><InlineCode>permission_level</InlineCode> - What the key is allowed to do</li>
          </ul>
        </div>
        <div className="p-6 rounded-lg border border-border">
          <h3 className="font-semibold text-foreground mb-2">Security Features</h3>
          <ul className="list-disc list-inside text-muted-foreground text-sm space-y-2">
            <li>Keys are hashed before storage</li>
            <li>Secret is only shown once at creation</li>
            <li>You can set expiration dates</li>
            <li>Revoke keys instantly from dashboard</li>
          </ul>
        </div>
      </div>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Creating an Access Key</h2>
      <p className="text-muted-foreground mb-4">
        You can create access keys from the Beevr dashboard or API:
      </p>

      <CodeBlock
        filename="API Request"
        language="bash"
        code={`POST /api/access-keys
Authorization: Bearer your_admin_token

{
  "name": "opencode-production",
  "tool_type": "opencode",
  "scope": "whole_workspace",
  "permission_level": "build_sandbox",
  "safety_level": "balanced",
  "expires_in_days": 30
}`}
      />

      <CodeBlock
        filename="Response"
        language="json"
        code={`{
  "id": "key_abc123",
  "name": "opencode-production",
  "key_prefix": "bee_abc123...",
  "full_key": "bee_abc123...",  // Only shown once!
  "workspace_id": "ws_def456",
  "permission_level": "build_sandbox",
  "safety_level": "balanced",
  "created_at": "2026-05-03T10:00:00Z",
  "expires_at": "2026-09-01T10:00:00Z"
}`}
      />

      <Callout type="danger" title="Save your secret immediately">
        The full key is only shown once at creation. If you lose it, rotate the key to generate a replacement.
      </Callout>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Available Permissions</h2>
      <ParamsTable
        params={[
          {
            name: "docs:read",
            type: "string",
            description: "Read and search workspace documents",
          },
          {
            name: "docs:write",
            type: "string",
            description: "Upload and modify documents",
          },
          {
            name: "agents:read",
            type: "string",
            description: "View existing agents",
          },
          {
            name: "agents:create",
            type: "string",
            description: "Create and edit agents",
          },
          {
            name: "agents:execute",
            type: "string",
            description: "Run agent workflows",
          },
          {
            name: "approvals:read",
            type: "string",
            description: "View pending approvals",
          },
          {
            name: "approvals:approve",
            type: "string",
            description: "Approve or reject pending requests",
          },
          {
            name: "workspace:admin",
            type: "string",
            description: "Full workspace access (use sparingly)",
          },
        ]}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Using Your Access Key</h2>
      <p className="text-muted-foreground mb-4">
        Once you have an access key, configure your CLI tool or MCP-compatible client with it:
      </p>

      <CodeBlock
        filename="Environment"
        language="bash"
        code={`export BEEVR_BASE_URL="https://app.beevr.com"
export BEEVR_ACCESS_KEY="bee_your_key_here"`}
      />

      <CodeBlock
        filename="Universal API"
        language="bash"
        code={`curl -s "$BEEVR_BASE_URL/api/universal" \\
  -H "Authorization: Bearer $BEEVR_ACCESS_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"action":"query_brain","query":"What docs explain onboarding?"}'`}
      />

      <CodeBlock
        filename="MCP-style config"
        language="json"
        code={`{
  "mcpServers": {
    "beevr": {
      "url": "https://app.beevr.com/api/universal/mcp",
      "headers": {
        "Authorization": "Bearer bee_your_key_here"
      }
    }
  }
}`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Best Practices</h2>
      <ul className="list-disc list-inside text-muted-foreground space-y-2">
        <li><strong>Use specific permissions</strong> - Only grant what the tool needs</li>
        <li><strong>Set expiration dates</strong> - Keys for temporary contractors</li>
        <li><strong>Rotate regularly</strong> - Replace keys every 90 days</li>
        <li><strong>Monitor usage</strong> - Check the dashboard for unusual activity</li>
        <li><strong>Revoke unused keys</strong> - Clean up keys you no longer need</li>
      </ul>

      <Callout type="tip" title="One key per tool">
        Create separate access keys for each CLI tool. This makes it easy to revoke access for one tool
        without affecting others.
      </Callout>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Revoking a Key</h2>
      <p className="text-muted-foreground mb-4">
        If a key is compromised or no longer needed, revoke it immediately:
      </p>

      <CodeBlock
        filename="API Request"
        language="bash"
        code={`DELETE /api/access-keys/key_abc123
Authorization: Bearer your_admin_token`}
      />

      <p className="text-muted-foreground mt-4">
        The key is invalidated instantly. Any CLI tool using that key will fail authentication on next request.
      </p>
    </DocPage>
  );
}
