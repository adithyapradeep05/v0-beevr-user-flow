import { DocPage } from "@/components/docs/doc-page";
import { CodeBlock, Callout, Step, InlineCode, ParamsTable } from "@/components/docs/doc-components";

export default function BuildingToolsPage() {
  return (
    <DocPage
      title="Building Tools"
      description="Create custom tools for your AI agents to use"
      previousHref="/docs/cli/cursor"
      previousLabel="Cursor"
      nextHref="/docs/agents"
      nextLabel="Agents"
    >
      <p className="text-lg text-muted-foreground mb-6">
        Tools extend your agents' capabilities by letting them interact with external systems,
        APIs, and data sources. Learn how to build tools that fit your workflow.
      </p>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">What Are Tools?</h2>
      <p className="text-muted-foreground mb-4">
        Tools are discrete actions that agents can call to accomplish specific tasks. Each tool has:
      </p>
      <ul className="list-disc list-inside text-muted-foreground space-y-2 mb-6">
        <li><strong>Name</strong> - How the agent refers to the tool</li>
        <li><strong>Description</strong> - When to use the tool (agent decides)</li>
        <li><strong>Input schema</strong> - What parameters the tool needs</li>
        <li><strong>Handler</strong> - The code that executes the tool</li>
      </ul>

      <CodeBlock
        filename="Example Tool Structure"
        language="typescript"
        code={`{
  name: "search_support_tickets",
  description: "Searches your support system for tickets matching a query",
  input: {
    type: "object",
    properties: {
      query: { type: "string", description: "Search query" },
      status: { type: "string", enum: ["open", "closed", "all"] }
    },
    required: ["query"]
  },
  handler: async (params) => {
    // Tool implementation
  }
}`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Building Your First Tool</h2>

      <Step number={1} title="Define the Tool Schema">
        <p className="mb-4">Start by defining what your tool does and what inputs it needs:</p>
        <CodeBlock
          filename="tools/github-search.ts"
          language="typescript"
          code={`export const githubSearchTool = {
  name: "search_github_issues",
  description: "Search GitHub issues across your organization's repositories. " +
    "Use this when you need to find bugs, feature requests, or code-related questions.",
  tags: ["github", "development"],

  input: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "The search query (e.g., 'authentication bug login')"
      },
      repo: {
        type: "string",
        description: "Specific repository to search (optional)"
      },
      state: {
        type: "string",
        enum: ["open", "closed", "all"],
        default: "open"
      }
    },
    required: ["query"]
  },

  // UI configuration
  ui: {
    category: "Development",
    icon: "github",
    prompt: "Search GitHub issues"
  }
};`}
        />
      </Step>

      <Step number={2} title="Implement the Handler">
        <p className="mb-4">Write the code that executes when the tool is called:</p>
        <CodeBlock
          filename="tools/github-search.ts"
          language="typescript"
          code={`export async function handleGitHubSearch(params: {
  query: string;
  repo?: string;
  state?: "open" | "closed" | "all";
}) {
  const { query, repo, state = "open" } = params;

  // Build the search URL
  const searchParams = new URLSearchParams({
    q: query,
    is: state,
    ...(repo && { repo })
  });

  const response = await fetch(
    \`https://api.github.com/search/issues?\${searchParams}\`,
    {
      headers: {
        Authorization: \`token \${process.env.GITHUB_TOKEN}\`,
        Accept: "application/vnd.github.v3+json"
      }
    }
  );

  if (!response.ok) {
    throw new Error(\`GitHub API error: \${response.status}\`);
  }

  const data = await response.json();

  return {
    content: [
      {
        type: "text",
        text: \`Found \${data.total_count} issues matching "\${query}"\` +
          (repo ? \` in \${repo}\` : "")
      }
    ],
    results: data.items.slice(0, 10).map(item => ({
      title: item.title,
      url: item.html_url,
      state: item.state,
      labels: item.labels.map(l => l.name)
    }))
  };
}`}
        />
      </Step>

      <Step number={3} title="Register the Tool">
        <p className="mb-4">Register your tool with Beevr so agents can use it:</p>
        <CodeBlock
          filename="Register Tool"
          language="bash"
          code={`# Using the Beevr CLI
opencode beevr tools register ./tools/github-search.ts

# Or via the API
POST /api/v1/tools
{
  "name": "search_github_issues",
  "schema": ...,
  "handler": "github-search.handleGitHubSearch",
  "workspace_id": "ws_xxx"
}`}
        />
      </Step>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Tool Categories</h2>
      <p className="text-muted-foreground mb-4">
        Organize your tools by category to make them easier to find:
      </p>

      <div className="grid sm:grid-cols-2 gap-4 my-6">
        <div className="p-4 rounded-lg border border-border">
          <h3 className="font-semibold text-foreground mb-2">Development</h3>
          <p className="text-sm text-muted-foreground mb-2">
            CI/CD, deployment, code review, debugging
          </p>
        </div>
        <div className="p-4 rounded-lg border border-border">
          <h3 className="font-semibold text-foreground mb-2">Data & Analysis</h3>
          <p className="text-sm text-muted-foreground mb-2">
            Database queries, analytics, reporting
          </p>
        </div>
        <div className="p-4 rounded-lg border border-border">
          <h3 className="font-semibold text-foreground mb-2">Communication</h3>
          <p className="text-sm text-muted-foreground mb-2">
            Slack, email, notifications, messaging
          </p>
        </div>
        <div className="p-4 rounded-lg border border-border">
          <h3 className="font-semibold text-foreground mb-2">Operations</h3>
          <p className="text-sm text-muted-foreground mb-2">
            Infra, monitoring, incident response
          </p>
        </div>
      </div>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Tool Input Schema</h2>
      <p className="text-muted-foreground mb-4">
        Define clear input schemas so agents know how to use your tools:
      </p>

      <ParamsTable
        params={[
          {
            name: "type",
            type: "string",
            description: "Must be 'object' for tool inputs",
          },
          {
            name: "properties",
            type: "object",
            description: "Define each parameter with name, type, and description",
          },
          {
            name: "required",
            type: "string[]",
            description: "Array of required parameter names",
          },
          {
            name: "description",
            type: "string",
            description: "Help text the agent uses to understand when to use the tool",
          },
        ]}
      />

      <Callout type="tip" title="Write clear descriptions">
        The description is the most important part. Write it from the agent's perspective,
        explaining when and why to use the tool.
      </Callout>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Tool Response Format</h2>
      <p className="text-muted-foreground mb-4">
        Return results in a structured format that agents can easily parse:
      </p>

      <CodeBlock
        filename="Tool Response"
        language="typescript"
        code={`{
  content: [
    {
      type: "text",
      text: "Summary of what the tool found or did"
    },
    {
      type: "image",
      url: "https://...",
      alt: "Optional image description"
    }
  ],
  // Optional structured data for agents to use
  results: [...],
  // Optional metadata
  metadata: {
    cached: false,
    duration_ms: 234
  }
}`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Error Handling</h2>
      <p className="text-muted-foreground mb-4">
        Handle errors gracefully so agents can recover or try alternatives:
      </p>

      <CodeBlock
        filename="Error Handling"
        language="typescript"
        code={`async function safeToolHandler(params: Params) {
  try {
    return await toolHandler(params);
  } catch (error) {
    // Return user-friendly error
    return {
      content: [
        {
          type: "text",
          text: \`Tool failed: \${error.message}\`
        }
      ],
      error: {
        type: error.name,
        retryable: isRetryableError(error)
      }
    };
  }
}

// Mark certain errors as retryable
function isRetryableError(error: Error): boolean {
  return (
    error.message.includes("timeout") ||
    error.message.includes("rate limit") ||
    error.message.includes("connection")
  );
}`}
      />

      <Callout type="info" title="Testing your tools">
        Use the Beevr dashboard to test tools in isolation before using them in agents.
        This helps ensure they handle edge cases correctly.
      </Callout>
    </DocPage>
  );
}
