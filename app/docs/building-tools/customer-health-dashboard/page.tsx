import { DocPage } from "@/components/docs/doc-page";
import { Callout, CodeBlock, Step } from "@/components/docs/doc-components";

export default function CustomerHealthDashboardPage() {
  return (
    <DocPage
      title="Customer Health Dashboard"
      description="Example tool build for turning workspace knowledge into a reviewed dashboard draft."
      previousHref="/docs/building-tools"
      previousLabel="Building Tools"
      nextHref="/docs/examples/bookstore-sales-agent"
      nextLabel="Bookstore Sales Agent"
    >
      <Step number={1} title="Create a sandbox build">
        Ask Beevr to build a dashboard using support notes, account docs, and CRM exports.
      </Step>
      <Step number={2} title="Use source-backed context">
        The builder should cite customer docs and show which sources shaped the health score.
      </Step>
      <Step number={3} title="Submit for approval">
        Any tool that writes back to CRM, sends updates, or exposes restricted docs needs approval.
      </Step>

      <CodeBlock
        filename="Prompt"
        language="text"
        code={`Build a customer health dashboard that uses support docs, account notes, and renewal data. Keep it sandboxed and submit the final tool for approval.`}
      />

      <Callout type="tip" title="Good first external-builder test">
        This example exercises search, sandbox tool creation, source citations, approval submission, and activity logs without needing a live external send.
      </Callout>
    </DocPage>
  );
}
