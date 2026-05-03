import { NextResponse } from "next/server";

// Tool definitions matching the ComposioToolPicker component
const composioTools = [
  {
    name: "Send Email",
    slug: "GMAIL_SEND_EMAIL",
    description: "Send an email via Gmail",
    category: "gmail",
    parameters: [
      { name: "to", type: "string", description: "Recipient email address", required: true },
      { name: "subject", type: "string", description: "Email subject line", required: true },
      { name: "body", type: "string", description: "Email body content", required: true },
    ],
  },
  {
    name: "Read Emails",
    slug: "GMAIL_READ_EMAILS",
    description: "Read emails from Gmail inbox",
    category: "gmail",
    parameters: [
      { name: "maxResults", type: "number", description: "Maximum number of emails to retrieve", required: false },
      { name: "label", type: "string", description: "Gmail label to filter by", required: false },
    ],
  },
  {
    name: "Search Emails",
    slug: "GMAIL_SEARCH_EMAILS",
    description: "Search emails using Gmail query syntax",
    category: "gmail",
    parameters: [
      { name: "query", type: "string", description: "Gmail search query", required: true },
      { name: "maxResults", type: "number", description: "Maximum number of results", required: false },
    ],
  },
  {
    name: "Create Event",
    slug: "GOOGLE_CALENDAR_CREATE_EVENT",
    description: "Create a new calendar event",
    category: "google_calendar",
    parameters: [
      { name: "summary", type: "string", description: "Event title/summary", required: true },
      { name: "startTime", type: "string", description: "Event start time (ISO 8601 format)", required: true },
      { name: "endTime", type: "string", description: "Event end time (ISO 8601 format)", required: true },
      { name: "description", type: "string", description: "Event description", required: false },
    ],
  },
  {
    name: "List Events",
    slug: "GOOGLE_CALENDAR_LIST_EVENTS",
    description: "List upcoming calendar events",
    category: "google_calendar",
    parameters: [
      { name: "maxResults", type: "number", description: "Maximum number of events", required: false },
      { name: "timeMin", type: "string", description: "Start time for query (ISO 8601)", required: false },
    ],
  },
  {
    name: "Update Event",
    slug: "GOOGLE_CALENDAR_UPDATE_EVENT",
    description: "Update an existing calendar event",
    category: "google_calendar",
    parameters: [
      { name: "eventId", type: "string", description: "ID of the event to update", required: true },
      { name: "summary", type: "string", description: "New event title", required: false },
      { name: "startTime", type: "string", description: "New start time", required: false },
    ],
  },
  {
    name: "Read Doc",
    slug: "GOOGLE_DOCS_READ_DOC",
    description: "Read content from a Google Doc",
    category: "google_docs",
    parameters: [
      { name: "documentId", type: "string", description: "Google Docs document ID", required: true },
    ],
  },
  {
    name: "Create Doc",
    slug: "GOOGLE_DOCS_CREATE_DOC",
    description: "Create a new Google Doc",
    category: "google_docs",
    parameters: [
      { name: "title", type: "string", description: "Document title", required: true },
      { name: "content", type: "string", description: "Initial content", required: false },
    ],
  },
  {
    name: "Update Doc",
    slug: "GOOGLE_DOCS_UPDATE_DOC",
    description: "Update content in a Google Doc",
    category: "google_docs",
    parameters: [
      { name: "documentId", type: "string", description: "Google Docs document ID", required: true },
      { name: "content", type: "string", description: "Content to append or replace", required: true },
      { name: "append", type: "boolean", description: "Append instead of replacing", required: false },
    ],
  },
  {
    name: "Read Sheet",
    slug: "GOOGLE_SHEETS_READ_SHEET",
    description: "Read data from a Google Sheet",
    category: "google_sheets",
    parameters: [
      { name: "spreadsheetId", type: "string", description: "Google Sheets spreadsheet ID", required: true },
      { name: "range", type: "string", description: "Cell range (e.g., 'Sheet1!A1:B10')", required: false },
    ],
  },
  {
    name: "Append Row",
    slug: "GOOGLE_SHEETS_APPEND_ROW",
    description: "Append a row to a Google Sheet",
    category: "google_sheets",
    parameters: [
      { name: "spreadsheetId", type: "string", description: "Google Sheets spreadsheet ID", required: true },
      { name: "values", type: "array", description: "Array of values to append as a row", required: true },
    ],
  },
  {
    name: "Update Cell",
    slug: "GOOGLE_SHEETS_UPDATE_CELL",
    description: "Update a specific cell in a Google Sheet",
    category: "google_sheets",
    parameters: [
      { name: "spreadsheetId", type: "string", description: "Google Sheets spreadsheet ID", required: true },
      { name: "range", type: "string", description: "Cell range (e.g., 'A1')", required: true },
      { name: "value", type: "string", description: "Value to set", required: true },
    ],
  },
  {
    name: "Create Page",
    slug: "NOTION_CREATE_PAGE",
    description: "Create a new page in Notion",
    category: "notion",
    parameters: [
      { name: "parentId", type: "string", description: "Parent page or database ID", required: true },
      { name: "title", type: "string", description: "Page title", required: true },
      { name: "content", type: "string", description: "Page content (markdown)", required: false },
    ],
  },
  {
    name: "Read Page",
    slug: "NOTION_READ_PAGE",
    description: "Read content from a Notion page",
    category: "notion",
    parameters: [
      { name: "pageId", type: "string", description: "Notion page ID", required: true },
    ],
  },
  {
    name: "Search Pages",
    slug: "NOTION_SEARCH_PAGES",
    description: "Search for pages in Notion",
    category: "notion",
    parameters: [
      { name: "query", type: "string", description: "Search query", required: true },
      { name: "filter", type: "string", description: "Property filter", required: false },
    ],
  },
  {
    name: "Add Comment",
    slug: "NOTION_ADD_COMMENT",
    description: "Add a comment to a Notion page",
    category: "notion",
    parameters: [
      { name: "pageId", type: "string", description: "Notion page ID", required: true },
      { name: "comment", type: "string", description: "Comment text", required: true },
    ],
  },
  {
    name: "Create Issue",
    slug: "JIRA_CREATE_ISSUE",
    description: "Create a new Jira issue",
    category: "jira",
    parameters: [
      { name: "projectKey", type: "string", description: "Jira project key (e.g., 'PROJ')", required: true },
      { name: "summary", type: "string", description: "Issue summary/title", required: true },
      { name: "description", type: "string", description: "Issue description", required: false },
      { name: "issueType", type: "string", description: "Issue type (Bug, Task, Story, etc.)", required: false },
    ],
  },
  {
    name: "Update Issue",
    slug: "JIRA_UPDATE_ISSUE",
    description: "Update an existing Jira issue",
    category: "jira",
    parameters: [
      { name: "issueKey", type: "string", description: "Jira issue key (e.g., 'PROJ-123')", required: true },
      { name: "summary", type: "string", description: "New summary", required: false },
      { name: "description", type: "string", description: "New description", required: false },
      { name: "status", type: "string", description: "New status", required: false },
    ],
  },
  {
    name: "Search Issues",
    slug: "JIRA_SEARCH_ISSUES",
    description: "Search for Jira issues using JQL",
    category: "jira",
    parameters: [
      { name: "jql", type: "string", description: "JQL query string", required: true },
      { name: "maxResults", type: "number", description: "Maximum number of results", required: false },
    ],
  },
  {
    name: "Add Comment",
    slug: "JIRA_ADD_COMMENT",
    description: "Add a comment to a Jira issue",
    category: "jira",
    parameters: [
      { name: "issueKey", type: "string", description: "Jira issue key", required: true },
      { name: "comment", type: "string", description: "Comment text", required: true },
    ],
  },
  {
    name: "List Files",
    slug: "GOOGLE_DRIVE_LIST_FILES",
    description: "List files in Google Drive",
    category: "google_drive",
    parameters: [
      { name: "folderId", type: "string", description: "Folder ID to list (root if not specified)", required: false },
      { name: "maxResults", type: "number", description: "Maximum number of files", required: false },
    ],
  },
  {
    name: "Upload File",
    slug: "GOOGLE_DRIVE_UPLOAD_FILE",
    description: "Upload a file to Google Drive",
    category: "google_drive",
    parameters: [
      { name: "name", type: "string", description: "File name", required: true },
      { name: "content", type: "string", description: "File content (base64 or text)", required: true },
      { name: "mimeType", type: "string", description: "MIME type of the file", required: true },
      { name: "parentId", type: "string", description: "Parent folder ID", required: false },
    ],
  },
];

// Group tools by category
const toolsByCategory = composioTools.reduce(
  (acc, tool) => {
    if (!acc[tool.category]) {
      acc[tool.category] = [];
    }
    acc[tool.category].push({
      name: tool.name,
      slug: tool.slug,
      description: tool.description,
      parameters: tool.parameters,
    });
    return acc;
  },
  {} as Record<string, typeof composioTools>
);

export async function GET() {
  return NextResponse.json({
    tools: composioTools,
    categories: Object.keys(toolsByCategory),
    toolsByCategory,
  });
}
