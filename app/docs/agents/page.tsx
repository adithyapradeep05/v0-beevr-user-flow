import { DocPage } from "@/components/docs/doc-page";
import { CodeBlock, Callout, InlineCode } from "@/components/docs/doc-components";

export default function AgentsPage() {
  return (
    <DocPage
      title="Agents"
      description="Understand how AI agents work in Beevr"
      previousHref="/docs/building-tools"
      previousLabel="Building Tools"
      nextHref="/docs/approvals"
      nextLabel="Approvals"
    >
      <p className="text-lg text-muted-foreground mb-6">
        Agents are AI-powered workflows that automate complex tasks using your company knowledge.
        Learn how to create, configure, and deploy agents.
      </p>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">What is an Agent?</h2>
      <p className="text-muted-foreground mb-4">
        An agent in Beevr is a configurable AI workflow that:
      </p>
      <ul className="list-disc list-inside text-muted-foreground space-y-2 mb-6">
        <li>Has access to your company documents and knowledge base</li>
        <li>Can use tools to interact with external systems</li>
        <li>Follows approval rules for sensitive actions</li>
        <li>Reports activity and outcomes to your workspace</li>
      </ul>

      <div className="p-6 rounded-lg border border-border bg-muted/30 my-6">
        <h3 className="font-semibold text-foreground mb-3">Agent Anatomy</h3>
        <div className="grid sm:grid-cols-4 gap-4 text-sm">
          <div className="text-center">
            <div className="h-10 w-10 rounded-full bg-primary/10 text-primary mx-auto mb-2 flex items-center justify-center">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <p className="font-medium">Trigger</p>
            <p className="text-muted-foreground text-xs">How it starts</p>
          </div>
          <div className="text-center">
            <div className="h-10 w-10 rounded-full bg-primary/10 text-primary mx-auto mb-2 flex items-center justify-center">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="font-medium">Context</p>
            <p className="text-muted-foreground text-xs">What it knows</p>
          </div>
          <div className="text-center">
            <div className="h-10 w-10 rounded-full bg-primary/10 text-primary mx-auto mb-2 flex items-center justify-center">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
              </svg>
            </div>
            <p className="font-medium">Tools</p>
            <p className="text-muted-foreground text-xs">What it can do</p>
          </div>
          <div className="text-center">
            <div className="h-10 w-10 rounded-full bg-primary/10 text-primary mx-auto mb-2 flex items-center justify-center">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="font-medium">Approval</p>
            <p className="text-muted-foreground text-xs">Safety rules</p>
          </div>
        </div>
      </div>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Creating an Agent</h2>
      <p className="text-muted-foreground mb-4">
        Agents can be created through the dashboard or API:
      </p>

      <CodeBlock
        filename="API Request"
        language="bash"
        code={`POST /api/v1/agents
Authorization: Bearer your_access_token

{
  "name": "Customer Onboarding Agent",
  "description": "Helps onboard new customers by checking docs and creating tasks",
  "model": "claude-sonnet-4",
  "context_sources": ["docs:onboarding", "docs:support"],
  "tools": ["create_slack_message", "create_task", "send_email"],
  "approval_policy": {
    "require_approval_for": ["send_email", "create_task"],
    "approvers": ["team-lead@company.com"]
  }
}`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Agent Configuration</h2>

      <div className="space-y-6">
        <div>
          <h3 className="font-semibold text-foreground mb-2">Context Sources</h3>
          <p className="text-muted-foreground text-sm mb-2">
            Define which documents and data sources the agent can access:
          </p>
          <CodeBlock
            filename="Context Configuration"
            language="json"
            code={`{
  "context_sources": [
    {
      "type": "docs_collection",
      "id": "docs_onboarding"
    },
    {
      "type": "docs_collection",
      "id": "docs_support"
    },
    {
      "type": "api",
      "name": "hubspot",
      "endpoints": ["contacts", "deals"]
    }
  ]
}`}
          />
        </div>

        <div>
          <h3 className="font-semibold text-foreground mb-2">Tools</h3>
          <p className="text-muted-foreground text-sm mb-2">
            Attach tools the agent can use during execution:
          </p>
          <CodeBlock
            filename="Tools Configuration"
            language="json"
            code={`{
  "tools": [
    "search_docs",
    "create_slack_message",
    "update_crm",
    "create_task",
    "send_email"
  ]
}`}
          />
        </div>

        <div>
          <h3 className="font-semibold text-foreground mb-2">Prompt Template</h3>
          <p className="text-muted-foreground text-sm mb-2">
            Customize how the agent interprets requests:
          </p>
          <CodeBlock
            filename="Prompt Template"
            language="markdown"
            code={`You are {{agent_name}}, a helpful onboarding assistant.

Your role is to help new customers get started with our product.
You have access to:
- Our onboarding documentation
- The customer's account information
- Tools to create tasks, send messages, and update records

When helping a customer:
1. Check their onboarding progress from our docs
2. Identify any pending setup steps
3. Offer to create tasks or send helpful reminders
4. Escalate to a human if they have billing issues

Always be friendly and professional. Never share sensitive data.`}
          />
        </div>
      </div>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Running Agents</h2>
      <p className="text-muted-foreground mb-4">
        Agents can be triggered in various ways:
      </p>

      <div className="grid sm:grid-cols-2 gap-4 my-6">
        <div className="p-4 rounded-lg border border-border">
          <h3 className="font-semibold text-foreground mb-2">Manual</h3>
          <p className="text-sm text-muted-foreground">
            Run from dashboard or via CLI command
          </p>
          <CodeBlock
            filename="Terminal"
            language="bash"
            code={`opencode beevr agents run my-agent --input "Help new user @sarah@example.com"`}
          />
        </div>
        <div className="p-4 rounded-lg border border-border">
          <h3 className="font-semibold text-foreground mb-2">Scheduled</h3>
          <p className="text-sm text-muted-foreground">
            Run on a cron schedule
          </p>
          <CodeBlock
            filename="Schedule Config"
            language="json"
            code={`{
  "trigger": {
    "type": "schedule",
    "cron": "0 9 * * 1"  // Every Monday at 9am
  }
}`}
          />
        </div>
        <div className="p-4 rounded-lg border border-border">
          <h3 className="font-semibold text-foreground mb-2">Webhook</h3>
          <p className="text-sm text-muted-foreground">
            Trigger via HTTP request
          </p>
          <CodeBlock
            filename="Webhook"
            language="bash"
            code={`POST /api/v1/agents/{agent_id}/run
{
  "input": {
    "event": "new_signup",
    "user_email": "user@example.com"
  }
}`}
          />
        </div>
        <div className="p-4 rounded-lg border border-border">
          <h3 className="font-semibold text-foreground mb-2">Agent-to-Agent</h3>
          <p className="text-sm text-muted-foreground">
            One agent triggers another
          </p>
          <CodeBlock
            filename="Tool Config"
            language="json"
            code={`{
  "tools": [{
    "name": "trigger_agent",
    "params": {
      "agent_id": "agent_xxx",
      "input": "{{output}}"
    }
  }]
}`}
          />
        </div>
      </div>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Monitoring Agent Runs</h2>
      <p className="text-muted-foreground mb-4">
        Track agent performance and activity:
      </p>

      <CodeBlock
        filename="Get Agent Runs"
        language="bash"
        code={`GET /api/v1/agents/{agent_id}/runs
Authorization: Bearer your_access_token

{
  "runs": [
    {
      "id": "run_abc123",
      "status": "completed",
      "started_at": "2026-05-03T10:00:00Z",
      "completed_at": "2026-05-03T10:02:34Z",
      "duration_ms": 154000,
      "input": {"user": "sarah@example.com"},
      "output": {"tasks_created": 3},
      "approval": {
        "required": true,
        "status": "approved",
        "approver": "team-lead@company.com"
      }
    }
  ]
}`}
      />

      <Callout type="tip" title="Start with templates">
        Check the agent template gallery for pre-built agents you can customize.
        This is faster than building from scratch.
      </Callout>
    </DocPage>
  );
}
