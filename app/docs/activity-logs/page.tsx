import { DocPage } from "@/components/docs/doc-page";
import { CodeBlock, ParamsTable } from "@/components/docs/doc-components";

export default function ActivityLogsPage() {
  return (
    <DocPage
      title="Activity Logs"
      description="Understand how Beevr records access-key usage, approvals, agent runs, and risky actions."
      previousHref="/docs/examples/bookstore-sales-agent"
      previousLabel="Bookstore Sales Agent"
      nextHref="/docs/approvals"
      nextLabel="Approvals"
    >
      <p className="text-lg text-muted-foreground mb-8">
        Logs make it clear who or what searched docs, started builds, submitted tools, ran agents, and approved risky actions.
      </p>

      <ParamsTable
        params={[
          { name: "created", type: "access_key", description: "A workspace admin created a key." },
          { name: "query_brain", type: "api", description: "An access key searched workspace docs." },
          { name: "mcp_tool_call", type: "mcp", description: "An MCP-style tool call was made." },
          { name: "run_agent", type: "agent", description: "An approved active agent was started." },
          { name: "rotated", type: "access_key", description: "A key secret was replaced and the old secret invalidated." },
        ]}
      />

      <CodeBlock
        filename="Access key log shape"
        language="json"
        code={`{
  "access_key_id": "uuid",
  "action": "mcp_tool_call",
  "details": {
    "tool": "beevr.query_brain",
    "results": 3
  },
  "success": true,
  "created_at": "2026-05-05T12:00:00Z"
}`}
      />
    </DocPage>
  );
}
