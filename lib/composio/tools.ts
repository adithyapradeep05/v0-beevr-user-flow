/**
 * Composio Tool Registry
 */

export interface ToolParameter {
  name: string;
  type: string;
  description: string;
  required: boolean;
  default?: unknown;
  enum?: string[];
}

export interface ToolDefinition {
  name: string;
  description: string;
  category: string;
  parameters: ToolParameter[];
  outputSchema?: Record<string, unknown>;
}

const GMAIL_TOOLS: ToolDefinition[] = [
  {
    name: "GMAIL_SEND_EMAIL",
    description: "Send an email via Gmail",
    category: "gmail",
    parameters: [
      { name: "to", type: "string", description: "Recipient email address", required: true },
      { name: "subject", type: "string", description: "Email subject line", required: true },
      { name: "body", type: "string", description: "Email body content", required: true },
      { name: "cc", type: "string", description: "CC recipients", required: false },
      { name: "bcc", type: "string", description: "BCC recipients", required: false },
    ],
  },
  {
    name: "GMAIL_LIST_EMAILS",
    description: "List and search emails in Gmail",
    category: "gmail",
    parameters: [
      { name: "query", type: "string", description: "Gmail search query", required: false },
      { name: "maxResults", type: "number", description: "Maximum results", required: false, default: 10 },
    ],
  },
];

const GOOGLECALENDAR_TOOLS: ToolDefinition[] = [
  {
    name: "GOOGLECALENDAR_CREATE_EVENT",
    description: "Create a new event in Google Calendar",
    category: "googlecalendar",
    parameters: [
      { name: "summary", type: "string", description: "Event title", required: true },
      { name: "description", type: "string", description: "Event description", required: false },
      { name: "startTime", type: "string", description: "Start time (ISO 8601)", required: true },
      { name: "endTime", type: "string", description: "End time (ISO 8601)", required: true },
      { name: "location", type: "string", description: "Event location", required: false },
    ],
  },
  {
    name: "GOOGLECALENDAR_LIST_EVENTS",
    description: "List upcoming events from Google Calendar",
    category: "googlecalendar",
    parameters: [
      { name: "calendarId", type: "string", description: "Calendar ID", required: false, default: "primary" },
      { name: "maxResults", type: "number", description: "Maximum results", required: false, default: 10 },
    ],
  },
];

const GOOGLEDOCS_TOOLS: ToolDefinition[] = [
  {
    name: "GOOGLEDOCS_READ_DOCUMENT",
    description: "Read content from a Google Doc",
    category: "googledocs",
    parameters: [
      { name: "documentId", type: "string", description: "The Google Doc document ID", required: true },
    ],
  },
];

const GOOGLESHEETS_TOOLS: ToolDefinition[] = [
  {
    name: "GOOGLESHEETS_APPEND_ROW",
    description: "Append a row of data to a Google Sheet",
    category: "googlesheets",
    parameters: [
      { name: "spreadsheetId", type: "string", description: "The Google Sheet ID", required: true },
      { name: "range", type: "string", description: "The range to append to", required: true },
      { name: "values", type: "string", description: "Comma-separated values", required: true },
    ],
  },
];

const NOTION_TOOLS: ToolDefinition[] = [
  {
    name: "NOTION_CREATE_PAGE",
    description: "Create a new page in Notion",
    category: "notion",
    parameters: [
      { name: "parentId", type: "string", description: "Parent page ID", required: true },
      { name: "title", type: "string", description: "Page title", required: true },
      { name: "content", type: "string", description: "Page content", required: false },
    ],
  },
];

const JIRA_TOOLS: ToolDefinition[] = [
  {
    name: "JIRA_CREATE_ISSUE",
    description: "Create a new Jira issue/ticket",
    category: "jira",
    parameters: [
      { name: "projectId", type: "string", description: "Jira project ID", required: true },
      { name: "summary", type: "string", description: "Issue summary", required: true },
      { name: "description", type: "string", description: "Issue description", required: false },
      { name: "issueType", type: "string", description: "Issue type", required: false, default: "Task" },
    ],
  },
];

export const TOOL_REGISTRY: ToolDefinition[] = [
  ...GMAIL_TOOLS,
  ...GOOGLECALENDAR_TOOLS,
  ...GOOGLEDOCS_TOOLS,
  ...GOOGLESHEETS_TOOLS,
  ...NOTION_TOOLS,
  ...JIRA_TOOLS,
];

export const TOOLS_BY_CATEGORY: Record<string, ToolDefinition[]> = {
  gmail: GMAIL_TOOLS,
  googlecalendar: GOOGLECALENDAR_TOOLS,
  googledocs: GOOGLEDOCS_TOOLS,
  googlesheets: GOOGLESHEETS_TOOLS,
  notion: NOTION_TOOLS,
  jira: JIRA_TOOLS,
};

export function getToolByName(name: string): ToolDefinition | undefined {
  return TOOL_REGISTRY.find((tool) => tool.name === name);
}

export const BEEVR_ACTION_TOOL_MAP: Record<string, string> = {
  send_email: "GMAIL_SEND_EMAIL",
  read_emails: "GMAIL_LIST_EMAILS",
  create_jira_ticket: "JIRA_CREATE_ISSUE",
  create_notion_page: "NOTION_CREATE_PAGE",
  add_google_calendar_event: "GOOGLECALENDAR_CREATE_EVENT",
  read_google_docs: "GOOGLEDOCS_READ_DOCUMENT",
  append_to_sheet: "GOOGLESHEETS_APPEND_ROW",
};

export function getComposioToolForAction(action: string): string | undefined {
  return BEEVR_ACTION_TOOL_MAP[action];
}
