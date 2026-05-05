import { DocPage } from "@/components/docs/doc-page";
import { CodeBlock, ParamsTable } from "@/components/docs/doc-components";

export default function CloudAgentBuildsPage() {
  return (
    <DocPage
      title="Cloud Agent Builds"
      description="Create hosted agents that use workspace knowledge, tools, tests, approvals, and run logs."
      previousHref="/docs/cloud-builds"
      previousLabel="Cloud Builds"
      nextHref="/docs/building-tools"
      nextLabel="Building Tools"
    >
      <p className="text-lg text-muted-foreground mb-8">
        A cloud agent build should produce a versioned workflow that can be tested, approved, activated, and audited.
      </p>

      <ParamsTable
        params={[
          { name: "trigger", type: "manual | schedule | event", description: "How the agent starts." },
          { name: "context", type: "docs | collections | sources", description: "Workspace knowledge the agent can use." },
          { name: "tools", type: "string[]", description: "Allowed sandbox or live actions." },
          { name: "approval_policy", type: "object", description: "Rules for external sends, tool installs, and activation." },
          { name: "logs", type: "run log", description: "Every build, test, approval, and run event is recorded." },
        ]}
      />

      <CodeBlock
        filename="Run an active agent"
        language="bash"
        code={`curl -s "$BEEVR_BASE_URL/api/universal" \\
  -H "Authorization: Bearer $BEEVR_ACCESS_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "action": "run_agent",
    "agent_id": "agent_xxx",
    "context": { "period": "last_week" }
  }'`}
      />
    </DocPage>
  );
}
