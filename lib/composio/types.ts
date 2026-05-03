export interface UserConnection {
  id: string;
  user_id: string;
  composio_connection_id: string;
  tool_name: string;
  account_identifier: string | null;
  status: 'active' | 'expired' | 'error';
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface ComposioTool {
  id: string;
  connection_id: string;
  tool_name: string;
  tool_schema: {
    name: string;
    description: string;
    parameters: {
      type: 'object';
      properties: Record<string, unknown>;
      required?: string[];
    };
  };
  description: string | null;
  category: string | null;
  is_enabled: boolean;
}

export interface ComposioExecution {
  id: string;
  user_id: string | null;
  connection_id: string | null;
  tool_name: string;
  parameters: Record<string, unknown>;
  result: Record<string, unknown> | null;
  status: 'success' | 'failed' | 'pending';
  error: string | null;
  duration_ms: number | null;
  created_at: string;
}

export interface ComposioOAuthSession {
  id: string;
  user_id: string;
  tool_name: string;
  state: string;
  redirect_url: string | null;
  status: 'pending' | 'completed' | 'failed' | 'expired';
  expires_at: string;
  created_at: string;
}

// Tool categories
export const TOOL_CATEGORIES = {
  email: ['gmail', 'googlecalendar'],
  documents: ['googledocs', 'googledrive', 'googlesheets', 'notion'],
  project_management: ['jira'],
  communication: ['googlemeet'],
} as const;

export type ToolCategory = keyof typeof TOOL_CATEGORIES;

// Common tools by category
export const COMMON_TOOLS = {
  gmail: [
    { name: 'GMAIL_SEND_EMAIL', description: 'Send an email' },
    { name: 'GMAIL_READ_EMAILS', description: 'Read emails from inbox' },
    { name: 'GMAIL_SEARCH_EMAILS', description: 'Search emails' },
  ],
  googledrive: [
    { name: 'GOOGLEDRIVE_LIST_FILES', description: 'List files in Drive' },
    { name: 'GOOGLEDRIVE_READ_FILE', description: 'Read a file' },
    { name: 'GOOGLEDRIVE_UPLOAD_FILE', description: 'Upload a file' },
  ],
  googledocs: [
    { name: 'GOOGLEDOCS_READ_DOCUMENT', description: 'Read a Google Doc' },
    { name: 'GOOGLEDOCS_CREATE_DOCUMENT', description: 'Create a new document' },
    { name: 'GOOGLEDOCS_UPDATE_DOCUMENT', description: 'Update a document' },
  ],
  googlesheets: [
    { name: 'GOOGLESHEETS_READ_SHEET', description: 'Read data from a sheet' },
    { name: 'GOOGLESHEETS_APPEND_ROW', description: 'Append a row to sheet' },
    { name: 'GOOGLESHEETS_UPDATE_CELL', description: 'Update a cell' },
  ],
  notion: [
    { name: 'NOTION_CREATE_PAGE', description: 'Create a Notion page' },
    { name: 'NOTION_READ_PAGE', description: 'Read a Notion page' },
    { name: 'NOTION_SEARCH_PAGES', description: 'Search Notion pages' },
    { name: 'NOTION_ADD_COMMENT', description: 'Add a comment' },
  ],
  jira: [
    { name: 'JIRA_CREATE_ISSUE', description: 'Create a Jira issue' },
    { name: 'JIRA_UPDATE_ISSUE', description: 'Update a Jira issue' },
    { name: 'JIRA_SEARCH_ISSUES', description: 'Search Jira issues' },
    { name: 'JIRA_ADD_COMMENT', description: 'Add a comment to issue' },
  ],
  googlecalendar: [
    { name: 'GOOGLECALENDAR_CREATE_EVENT', description: 'Create calendar event' },
    { name: 'GOOGLECALENDAR_LIST_EVENTS', description: 'List calendar events' },
    { name: 'GOOGLECALENDAR_UPDATE_EVENT', description: 'Update an event' },
  ],
} as const;
