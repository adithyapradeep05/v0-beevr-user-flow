import { DocPage } from "@/components/docs/doc-page";
import { CodeBlock, Step } from "@/components/docs/doc-components";

export default function BookstoreSalesAgentPage() {
  return (
    <DocPage
      title="Bookstore Sales Agent"
      description="Build a daily agent that summarizes sales, revenue, and top authors."
      previousHref="/docs/building-tools/customer-health-dashboard"
      previousLabel="Customer Health Dashboard"
      nextHref="/docs/activity-logs"
      nextLabel="Activity Logs"
    >
      <Step number={1} title="Connect data">
        Upload a CSV or connect Google Sheets with books sold, revenue, dates, and author metadata.
      </Step>
      <Step number={2} title="Create the agent">
        Ask Beevr to summarize last week and yesterday every morning.
      </Step>
      <Step number={3} title="Test safely">
        Preview output against sample data and add requested edits such as top authors.
      </Step>
      <Step number={4} title="Activate with approval">
        Approve the schedule and any destination such as email or Slack.
      </Step>

      <CodeBlock
        filename="Prompt"
        language="text"
        code={`Build an agent for my bookstore that summarizes books sold last week and yesterday's revenue every morning. Add top authors and include source rows.`}
      />
    </DocPage>
  );
}
