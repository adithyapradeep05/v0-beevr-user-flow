import { DocPage } from "@/components/docs/doc-page";
import { CodeBlock, Callout, InlineCode, ParamsTable } from "@/components/docs/doc-components";

export default function ApprovalsPage() {
  return (
    <DocPage
      title="Approvals"
      description="Set up approval flows for sensitive agent operations"
      previousHref="/docs/agents"
      previousLabel="Agents"
      nextHref="/docs/quickstart"
      nextLabel="Back to Quick Start"
    >
      <p className="text-lg text-muted-foreground mb-6">
        Approval flows let you add human oversight to automated processes.
        Configure which actions require approval before execution.
      </p>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Why Approvals Matter</h2>
      <p className="text-muted-foreground mb-4">
        Even though agents are powerful, some actions should always require human confirmation:
      </p>
      <ul className="list-disc list-inside text-muted-foreground space-y-2 mb-6">
        <li><strong>Sending external communications</strong> - emails, Slack messages to customers</li>
        <li><strong>Making changes to production</strong> - deployments, database writes</li>
        <li><strong>Accessing sensitive data</strong> - PII, financial records</li>
        <li><strong>Spending money</strong> - refunds, purchases, credits</li>
      </ul>

      <div className="p-6 rounded-lg border border-border bg-muted/30 my-6">
        <h3 className="font-semibold text-foreground mb-4">Approval Flow Example</h3>
        <div className="flex items-center justify-between gap-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold">1</div>
            <span>Agent wants to send email</span>
          </div>
          <div className="flex-1 h-px bg-border" />
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-yellow-500 text-black flex items-center justify-center text-xs font-bold">2</div>
            <span>Approval requested</span>
          </div>
          <div className="flex-1 h-px bg-border" />
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-green-500 text-white flex items-center justify-center text-xs font-bold">3</div>
            <span>Approved - email sent</span>
          </div>
        </div>
      </div>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Configuring Approvals</h2>
      <p className="text-muted-foreground mb-4">
        Set up approval policies at the workspace or agent level:
      </p>

      <CodeBlock
        filename="Workspace-level Policy"
        language="json"
        code={`{
  "approval_policy": {
    "workspace_default": true,
    "require_approval_for": [
      "send_email",
      "send_slack_message",
      "deploy_to_production",
      "process_refund",
      "delete_records"
    ],
    "approvers": [
      "team-lead@company.com",
      "security@company.com"
    ],
    "auto_approve_conditions": {
      "send_email": {
        "internal_only": true,
        "domains": ["@company.com"]
      }
    }
  }
}`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Per-Agent Configuration</h2>
      <p className="text-muted-foreground mb-4">
        Override workspace defaults for specific agents:
      </p>

      <CodeBlock
        filename="Agent-specific Policy"
        language="json"
        code={`{
  "name": "Customer Support Agent",
  "approval_policy": {
    "inherit_workspace": false,
    "require_approval_for": [
      "process_refund",
      "update_ticket_status"
    ],
    "approvers": ["support-manager@company.com"],
    "auto_approve_conditions": {
      "update_ticket_status": {
        "new_status": "resolved"
      },
      "send_email": {
        "type": "greeting"
      }
    }
  }
}`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Approval Rules Reference</h2>
      <ParamsTable
        params={[
          {
            name: "require_approval_for",
            type: "string[]",
            description: "List of tool names that require approval before execution",
          },
          {
            name: "approvers",
            type: "string[]",
            description: "Email addresses or role names of people who can approve",
          },
          {
            name: "auto_approve_conditions",
            type: "object",
            description: "Conditions that allow actions to proceed without approval",
          },
          {
            name: "timeout_minutes",
            type: "number",
            description: "How long to wait for approval before failing (default: 60)",
            default: "60",
          },
          {
            name: "escalation_policy",
            type: "object",
            description: "What to do if no approver is available",
          },
        ]}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Auto-Approve Conditions</h2>
      <p className="text-muted-foreground mb-4">
        Define conditions where actions can proceed without human approval:
      </p>

      <CodeBlock
        filename="Auto-Approve Examples"
        language="json"
        code={`{
  "auto_approve_conditions": {
    // Approve internal emails automatically
    "send_email": {
      "recipient_domain": "@company.com"
    },

    // Approve low-value refunds
    "process_refund": {
      "amount_lte": 50
    },

    // Approve resolved tickets
    "update_ticket_status": {
      "new_status": "resolved",
      "previous_status": "open"
    },

    // Approve during business hours
    "send_slack_message": {
      "business_hours_only": true,
      "timezone": "America/Los_Angeles"
    }
  }
}`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Managing Approvals</h2>
      <p className="text-muted-foreground mb-4">
        Approvers receive notifications and can respond via dashboard, Slack, or API:
      </p>

      <CodeBlock
        filename="List Pending Approvals"
        language="bash"
        code={`GET /api/v1/approvals/pending
Authorization: Bearer your_approver_token

{
  "pending": [
    {
      "id": "approval_xyz789",
      "agent_id": "agent_customer_support",
      "agent_run_id": "run_abc123",
      "tool": "send_email",
      "params": {
        "to": "customer@example.com",
        "subject": "Re: Your support ticket",
        "body": "Hi, We noticed your issue..."
      },
      "requested_at": "2026-05-03T10:00:00Z",
      "status": "pending",
      "requested_by": "agent@beevr.io"
    }
  ]
}`}
      />

      <CodeBlock
        filename="Respond to Approval"
        language="bash"
        code={`POST /api/v1/approvals/approval_xyz789/respond
Authorization: Bearer your_approver_token

{
  "decision": "approved",  // or "rejected"
  "comment": "Approved - customer is VIP",
  "expires_in": 300  // Approve for 5 minutes only
}`}
      />

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Slack Integration</h2>
      <p className="text-muted-foreground mb-4">
        Approvers can respond to approval requests directly from Slack:
      </p>

      <CodeBlock
        filename="Slack Approval Message"
        language="markdown"
        code={`:robot_face: *Agent Request Approval*

*Agent:* Customer Support Agent
*Action:* Send Email
*To:* customer@example.com
*Subject:* Re: Your support ticket

> Hi Sarah, We noticed your issue with...

:white_check_mark: *Approve* | :x: *Reject* | :eyes: *View Details*`}
      />

      <Callout type="tip" title="Set up Slack notifications">
        Configure Slack integration in workspace settings so approvers get
        notifications where they already work.
      </Callout>

      <h2 className="text-2xl font-bold text-foreground mt-8 mb-4">Audit Trail</h2>
      <p className="text-muted-foreground mb-4">
        All approval decisions are logged for compliance:
      </p>

      <CodeBlock
        filename="Audit Log Entry"
        language="json"
        code={`{
  "event": "approval_decision",
  "timestamp": "2026-05-03T10:05:00Z",
  "approval_id": "approval_xyz789",
  "agent_id": "agent_customer_support",
  "tool": "send_email",
  "decision": "approved",
  "approver": "team-lead@company.com",
  "comment": "Approved - customer is VIP",
  "ip_address": "203.0.113.42",
  "user_agent": "Beevr/1.0"
}`}
      />

      <Callout type="info" title="Compliance ready">
        Approval logs are retained for 90 days and can be exported for
        compliance reporting.
      </Callout>
    </DocPage>
  );
}
