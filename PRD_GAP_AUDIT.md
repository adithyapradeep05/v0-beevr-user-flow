# Beevr PRD Gap Audit

Source PRDs:

- `/Users/animesh/Downloads/beevr prd  (9).pdf`
- `/Users/animesh/Downloads/beevr prd  (10).pdf`

## Current Status

Beevr has a strong product shell for workspace chat, docs, agents, approvals, sources, access keys, and public docs. The platform is not yet fully complete against the PRDs. The most complete slice after this pass is Workspace Access Keys plus a usable Universal API/MCP-style interface.

## Implemented In This Pass

- Workspace Access Keys authenticate external builders through `Authorization: Bearer bee_...` or `x-api-key`.
- `/api/universal` now validates `access_keys`, checks active/expired status, enforces capabilities, logs usage, and scopes requests to the key workspace.
- `/api/universal/mcp` exposes an MCP-style manifest and tool-call endpoint for `beevr.query_brain`, `beevr.list_agents`, and `beevr.run_agent`.
- Access key creation returns generated setup instructions, including system prompt, environment variables, API curl, and MCP config.
- Access keys can be rotated; the new key is shown once and old clients are invalidated.
- Public docs now include the PRD MVP pages for cloud builds, cloud agent builds, customer health dashboard, bookstore sales agent, and activity logs.
- The dashboard docs detail page is no longer empty.

## Remaining Gaps

| PRD Area | Status | Gap |
| --- | --- | --- |
| Home chat + live work logs | Partial | Chat exists, but live build/action log semantics are not fully wired into every workflow. |
| Workspace isolation | Partial | Core routes often scope by current workspace, but every connector/action path still needs explicit tenant tests. |
| Data ingestion | Partial | Upload and embeddings exist; connector sync needs deeper indexing, provenance, and provider permission mapping. |
| Source-backed answers | Partial | RAG returns sources, but citation quality, chunks, no-answer behavior, and saved source history need hardening. |
| Agent builder | Partial | Agent creation and canvas exist, but graph persistence, versioning, dry-run, activation approval, and runtime contracts need unification. |
| Runtime/actions | Partial | Manual runs and approval pauses exist, but durable resume, queues, schedules, retries, and live Gmail/Slack actions are incomplete. |
| Approvals | Partial | Queue and decision routes exist, but edited approval payloads and resume semantics need completion. |
| Memory | Partial | Chat history exists; long-term org/user memory and Mem0-style scoped recall are not complete in this checkout. |
| Auto document creator | Missing/Partial | Docs upload/indexing exists, but employment-contract style draft, preview, approval, and send flow still needs implementation. |
| Metrics | Missing/Partial | Product metrics for activation, source-backed rate, access-key conversions, builds, and agent run outcomes need a durable model. |

## Next PR Queue

1. Durable agent runtime: versions, node runs, resumable approvals, idempotency, retries, schedules, and activation approval.
2. Auto document creator: `/api/documents/draft`, source-doc selection, contract draft preview, approval record, and email send after approval.
3. Connector indexing: Google Drive/Gmail content ingestion, Slack/Notion chunk provenance, and provider permission mapping.
4. Workspace isolation tests: access keys, docs, collections, teams, sources, agents, approvals, and universal API cross-workspace denial tests.
5. Memory engine: scoped user/org/team memory table, retrieval hooks in chat/agents, and deletion/export controls.
