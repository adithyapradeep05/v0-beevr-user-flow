import { DocPage } from "@/components/docs/doc-page";
import { Callout, CodeBlock, Step } from "@/components/docs/doc-components";

export default function CloudBuildsPage() {
  return (
    <DocPage
      title="Cloud Builds"
      description="Build, test, review, and activate Beevr agents and tools without managing infrastructure."
      previousHref="/docs/cli/cursor"
      previousLabel="Cursor"
      nextHref="/docs/cloud-builds/agents"
      nextLabel="Cloud Agent Builds"
    >
      <p className="text-lg text-muted-foreground mb-8">
        Cloud builds turn a plain-English request into a sandboxed draft that can be tested before anything goes live.
      </p>

      <Step number={1} title="Describe the work">
        Tell Beevr what you want to automate from Home chat or the agent builder.
      </Step>
      <Step number={2} title="Build in sandbox">
        Beevr creates a plan, chooses allowed workspace context, and produces a draft workflow.
      </Step>
      <Step number={3} title="Review and test">
        Run a dry test, inspect outputs, and edit prompts, data sources, and actions.
      </Step>
      <Step number={4} title="Approve activation">
        Risky actions, external sends, and activation require approval before they can run live.
      </Step>

      <CodeBlock
        filename="Universal API"
        language="bash"
        code={`curl -s "$BEEVR_BASE_URL/api/universal" \\
  -H "Authorization: Bearer $BEEVR_ACCESS_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"action":"list_agents"}'`}
      />

      <Callout type="warning" title="Sandbox first">
        Workspace Access Keys can build drafts and run sandbox tests when permitted, but installing tools or activating agents must go through approval unless the key is explicitly trusted.
      </Callout>
    </DocPage>
  );
}
