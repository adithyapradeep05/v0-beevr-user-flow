"use client";

import { useState } from "react";
import { Search, Mail, Calendar, FileText, Table, MessageSquare, AlertCircle, Plug } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface Tool {
  name: string;
  slug: string;
  description: string;
  category: string;
  icon: React.ReactNode;
  parameters?: {
    name: string;
    type: string;
    description: string;
    required: boolean;
  }[];
}

interface ToolCategory {
  name: string;
  icon: React.ReactNode;
  tools: Tool[];
}

const composioTools: ToolCategory[] = [
  {
    name: "Gmail",
    icon: <Mail className="h-4 w-4" />,
    tools: [
      {
        name: "Send Email",
        slug: "GMAIL_SEND_EMAIL",
        description: "Send an email via Gmail",
        category: "gmail",
        icon: <Mail className="h-4 w-4" />,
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
        icon: <Mail className="h-4 w-4" />,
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
        icon: <Mail className="h-4 w-4" />,
        parameters: [
          { name: "query", type: "string", description: "Gmail search query (e.g., 'from:user@example.com')", required: true },
          { name: "maxResults", type: "number", description: "Maximum number of results", required: false },
        ],
      },
    ],
  },
  {
    name: "Google Calendar",
    icon: <Calendar className="h-4 w-4" />,
    tools: [
      {
        name: "Create Event",
        slug: "GOOGLE_CALENDAR_CREATE_EVENT",
        description: "Create a new calendar event",
        category: "google_calendar",
        icon: <Calendar className="h-4 w-4" />,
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
        icon: <Calendar className="h-4 w-4" />,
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
        icon: <Calendar className="h-4 w-4" />,
        parameters: [
          { name: "eventId", type: "string", description: "ID of the event to update", required: true },
          { name: "summary", type: "string", description: "New event title", required: false },
          { name: "startTime", type: "string", description: "New start time", required: false },
        ],
      },
    ],
  },
  {
    name: "Google Docs",
    icon: <FileText className="h-4 w-4" />,
    tools: [
      {
        name: "Read Doc",
        slug: "GOOGLE_DOCS_READ_DOC",
        description: "Read content from a Google Doc",
        category: "google_docs",
        icon: <FileText className="h-4 w-4" />,
        parameters: [
          { name: "documentId", type: "string", description: "Google Docs document ID", required: true },
        ],
      },
      {
        name: "Create Doc",
        slug: "GOOGLE_DOCS_CREATE_DOC",
        description: "Create a new Google Doc",
        category: "google_docs",
        icon: <FileText className="h-4 w-4" />,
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
        icon: <FileText className="h-4 w-4" />,
        parameters: [
          { name: "documentId", type: "string", description: "Google Docs document ID", required: true },
          { name: "content", type: "string", description: "Content to append or replace", required: true },
          { name: "append", type: "boolean", description: "Append instead of replacing", required: false },
        ],
      },
    ],
  },
  {
    name: "Google Sheets",
    icon: <Table className="h-4 w-4" />,
    tools: [
      {
        name: "Read Sheet",
        slug: "GOOGLE_SHEETS_READ_SHEET",
        description: "Read data from a Google Sheet",
        category: "google_sheets",
        icon: <Table className="h-4 w-4" />,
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
        icon: <Table className="h-4 w-4" />,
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
        icon: <Table className="h-4 w-4" />,
        parameters: [
          { name: "spreadsheetId", type: "string", description: "Google Sheets spreadsheet ID", required: true },
          { name: "range", type: "string", description: "Cell range (e.g., 'A1')", required: true },
          { name: "value", type: "string", description: "Value to set", required: true },
        ],
      },
    ],
  },
  {
    name: "Notion",
    icon: <FileText className="h-4 w-4" />,
    tools: [
      {
        name: "Create Page",
        slug: "NOTION_CREATE_PAGE",
        description: "Create a new page in Notion",
        category: "notion",
        icon: <FileText className="h-4 w-4" />,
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
        icon: <FileText className="h-4 w-4" />,
        parameters: [
          { name: "pageId", type: "string", description: "Notion page ID", required: true },
        ],
      },
      {
        name: "Search Pages",
        slug: "NOTION_SEARCH_PAGES",
        description: "Search for pages in Notion",
        category: "notion",
        icon: <FileText className="h-4 w-4" />,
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
        icon: <MessageSquare className="h-4 w-4" />,
        parameters: [
          { name: "pageId", type: "string", description: "Notion page ID", required: true },
          { name: "comment", type: "string", description: "Comment text", required: true },
        ],
      },
    ],
  },
  {
    name: "Jira",
    icon: <AlertCircle className="h-4 w-4" />,
    tools: [
      {
        name: "Create Issue",
        slug: "JIRA_CREATE_ISSUE",
        description: "Create a new Jira issue",
        category: "jira",
        icon: <AlertCircle className="h-4 w-4" />,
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
        icon: <AlertCircle className="h-4 w-4" />,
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
        icon: <Search className="h-4 w-4" />,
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
        icon: <MessageSquare className="h-4 w-4" />,
        parameters: [
          { name: "issueKey", type: "string", description: "Jira issue key", required: true },
          { name: "comment", type: "string", description: "Comment text", required: true },
        ],
      },
    ],
  },
  {
    name: "Google Drive",
    icon: <FileText className="h-4 w-4" />,
    tools: [
      {
        name: "List Files",
        slug: "GOOGLE_DRIVE_LIST_FILES",
        description: "List files in Google Drive",
        category: "google_drive",
        icon: <FileText className="h-4 w-4" />,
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
        icon: <FileText className="h-4 w-4" />,
        parameters: [
          { name: "name", type: "string", description: "File name", required: true },
          { name: "content", type: "string", description: "File content (base64 or text)", required: true },
          { name: "mimeType", type: "string", description: "MIME type of the file", required: true },
          { name: "parentId", type: "string", description: "Parent folder ID", required: false },
        ],
      },
    ],
  },
];

interface ComposioToolPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectTool: (toolName: string) => void;
}

export function ComposioToolPicker({ open, onOpenChange, onSelectTool }: ComposioToolPickerProps) {
  const [search, setSearch] = useState("");
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null);

  const filteredCategories = composioTools
    .map((category) => ({
      ...category,
      tools: category.tools.filter(
        (tool) =>
          tool.name.toLowerCase().includes(search.toLowerCase()) ||
          tool.description.toLowerCase().includes(search.toLowerCase()) ||
          tool.slug.toLowerCase().includes(search.toLowerCase())
      ),
    }))
    .filter((category) => category.tools.length > 0);

  const handleSelectTool = (tool: Tool) => {
    setSelectedTool(tool);
  };

  const handleConfirm = () => {
    if (selectedTool) {
      onSelectTool(`${selectedTool.name} (${selectedTool.slug})`);
      setSelectedTool(null);
      setSearch("");
      onOpenChange(false);
    }
  };

  const handleClose = () => {
    setSelectedTool(null);
    setSearch("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plug className="h-5 w-5 text-primary" />
            Composio Tool Picker
          </DialogTitle>
          <DialogDescription>
            Select a tool to add as an action node in your workflow
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search tools..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <ScrollArea className="flex-1 -mx-6 px-6">
          {selectedTool ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{selectedTool.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedTool.description}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setSelectedTool(null)}>
                  Back
                </Button>
              </div>

              <div className="p-3 rounded-lg bg-muted">
                <Label className="text-xs text-muted-foreground">Tool Identifier</Label>
                <p className="font-mono text-sm mt-1">{selectedTool.slug}</p>
              </div>

              {selectedTool.parameters && selectedTool.parameters.length > 0 && (
                <div>
                  <Label className="text-sm font-medium mb-2 block">Parameters</Label>
                  <div className="space-y-2">
                    {selectedTool.parameters.map((param) => (
                      <div key={param.name} className="p-3 rounded-lg border bg-card">
                        <div className="flex items-center gap-2">
                          <code className="text-sm font-mono">{param.name}</code>
                          <span className="text-xs text-muted-foreground">({param.type})</span>
                          {param.required && (
                            <span className="text-xs bg-destructive/20 text-destructive px-1.5 py-0.5 rounded">
                              Required
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{param.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setSelectedTool(null)}>
                  Cancel
                </Button>
                <Button onClick={handleConfirm}>
                  Add Tool to Canvas
                </Button>
              </div>
            </div>
          ) : (
            <Accordion type="multiple" className="w-full">
              {filteredCategories.map((category) => (
                <AccordionItem key={category.name} value={category.name}>
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-2">
                      {category.icon}
                      <span className="font-medium">{category.name}</span>
                      <span className="text-xs text-muted-foreground">
                        ({category.tools.length} tools)
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-1 pt-2">
                      {category.tools.map((tool) => (
                        <button
                          key={tool.slug}
                          onClick={() => handleSelectTool(tool)}
                          className="w-full flex items-start gap-3 p-3 rounded-lg text-left hover:bg-muted transition-colors"
                        >
                          <div className="mt-0.5">{tool.icon}</div>
                          <div className="flex-1">
                            <div className="font-medium text-sm">{tool.name}</div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              {tool.description}
                            </div>
                            {tool.parameters && tool.parameters.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {tool.parameters.slice(0, 3).map((param) => (
                                  <span
                                    key={param.name}
                                    className={cn(
                                      "text-xs px-1.5 py-0.5 rounded",
                                      param.required
                                        ? "bg-destructive/20 text-destructive"
                                        : "bg-muted text-muted-foreground"
                                    )}
                                  >
                                    {param.name}
                                  </span>
                                ))}
                                {tool.parameters.length > 3 && (
                                  <span className="text-xs text-muted-foreground">
                                    +{tool.parameters.length - 3} more
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}

              {filteredCategories.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No tools found matching your search
                </div>
              )}
            </Accordion>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
