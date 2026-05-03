// Agent node executor types and functions

export interface NodeConfig {
  toolName?: string;
  connectionId?: string;
  parameters?: Record<string, unknown>;
  outputMapping?: Record<string, string>;
}

export interface ExecutionContext {
  nodeOutputs: Record<string, unknown>;
  userVariables: Record<string, unknown>;
}

export interface ExecutionResult {
  success: boolean;
  output?: unknown;
  error?: string;
}

// Execute a composio node
export async function executeComposioNode(
  config: NodeConfig,
  context: ExecutionContext
): Promise<ExecutionResult> {
  const { toolName, connectionId, parameters, outputMapping } = config;

  if (!toolName) {
    return { success: false, error: "No tool specified" };
  }

  try {
    // In a real implementation, this would call the Composio API
    // For now, we simulate the execution
    const result = await simulateComposioExecution(toolName, parameters || {});

    // Apply output mapping if specified
    let output = result;
    if (outputMapping && Object.keys(outputMapping).length > 0) {
      output = applyOutputMapping(result, outputMapping, context.nodeOutputs);
    }

    return { success: true, output };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

// Simulate Composio tool execution (placeholder for actual API call)
async function simulateComposioExecution(
  toolName: string,
  parameters: Record<string, unknown>
): Promise<unknown> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Return mock results based on tool
  const mockResults: Record<string, unknown> = {
    GMAIL_SEND_EMAIL: {
      success: true,
      messageId: `msg_${Date.now()}`,
      to: parameters.to,
      subject: parameters.subject,
    },
    GMAIL_READ_EMAILS: {
      emails: [
        { id: "email_1", from: "test@example.com", subject: "Test Email", date: new Date().toISOString() },
      ],
      total: 1,
    },
    GMAIL_SEARCH_EMAILS: {
      emails: [],
      query: parameters.query,
      count: 0,
    },
    GOOGLE_CALENDAR_CREATE_EVENT: {
      success: true,
      eventId: `event_${Date.now()}`,
      summary: parameters.summary,
      startTime: parameters.startTime,
    },
    GOOGLE_CALENDAR_LIST_EVENTS: {
      events: [],
      count: 0,
    },
    GOOGLE_CALENDAR_UPDATE_EVENT: {
      success: true,
      eventId: parameters.eventId,
    },
    GOOGLE_DOCS_READ_DOC: {
      content: "Document content here...",
      documentId: parameters.documentId,
    },
    GOOGLE_DOCS_CREATE_DOC: {
      success: true,
      documentId: `doc_${Date.now()}`,
      title: parameters.title,
    },
    GOOGLE_DOCS_UPDATE_DOC: {
      success: true,
      documentId: parameters.documentId,
      updated: true,
    },
    GOOGLE_SHEETS_READ_SHEET: {
      data: [["Header 1", "Header 2"], ["Value 1", "Value 2"]],
      spreadsheetId: parameters.spreadsheetId,
    },
    GOOGLE_SHEETS_APPEND_ROW: {
      success: true,
      spreadsheetId: parameters.spreadsheetId,
      values: parameters.values,
    },
    GOOGLE_SHEETS_UPDATE_CELL: {
      success: true,
      spreadsheetId: parameters.spreadsheetId,
      range: parameters.range,
      value: parameters.value,
    },
    NOTION_CREATE_PAGE: {
      success: true,
      pageId: `page_${Date.now()}`,
      title: parameters.title,
    },
    NOTION_READ_PAGE: {
      content: "Page content...",
      pageId: parameters.pageId,
    },
    NOTION_SEARCH_PAGES: {
      results: [],
      query: parameters.query,
    },
    NOTION_ADD_COMMENT: {
      success: true,
      pageId: parameters.pageId,
      comment: parameters.comment,
    },
    JIRA_CREATE_ISSUE: {
      success: true,
      issueKey: `PROJ-${Date.now()}`,
      projectKey: parameters.projectKey,
      summary: parameters.summary,
    },
    JIRA_UPDATE_ISSUE: {
      success: true,
      issueKey: parameters.issueKey,
    },
    JIRA_SEARCH_ISSUES: {
      issues: [],
      jql: parameters.jql,
      count: 0,
    },
    JIRA_ADD_COMMENT: {
      success: true,
      issueKey: parameters.issueKey,
      comment: parameters.comment,
    },
    GOOGLE_DRIVE_LIST_FILES: {
      files: [],
      count: 0,
    },
    GOOGLE_DRIVE_UPLOAD_FILE: {
      success: true,
      fileId: `file_${Date.now()}`,
      name: parameters.name,
    },
  };

  return mockResults[toolName] || { success: true, toolName, parameters };
}

// Apply output mapping to transform tool result
function applyOutputMapping(
  result: unknown,
  mapping: Record<string, string>,
  nodeOutputs: Record<string, unknown>
): Record<string, unknown> {
  const mapped: Record<string, unknown> = {};

  for (const [targetKey, sourcePath] of Object.entries(mapping)) {
    // Handle special references like $prev (previous node output) or $var (variables)
    if (sourcePath.startsWith("$prev.")) {
      const outputKey = sourcePath.replace("$prev.", "");
      mapped[targetKey] = getNestedValue(result, outputKey);
    } else if (sourcePath.startsWith("$var.")) {
      const varName = sourcePath.replace("$var.", "");
      mapped[targetKey] = nodeOutputs[varName];
    } else {
      mapped[targetKey] = getNestedValue(result, sourcePath);
    }
  }

  return mapped;
}

// Get nested value from object using dot notation
function getNestedValue(obj: unknown, path: string): unknown {
  return path.split(".").reduce((acc: unknown, key) => {
    if (acc && typeof acc === "object" && key in acc) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

// Execute any node based on its type
export async function executeNode(
  nodeType: string,
  config: NodeConfig,
  context: ExecutionContext
): Promise<ExecutionResult> {
  switch (nodeType) {
    case "composio":
      return executeComposioNode(config, context);
    case "trigger":
      return { success: true, output: { triggered: true } };
    case "query":
      return { success: true, output: { data: [] } };
    case "reasoning":
      return { success: true, output: { reasoning: "Processed" } };
    case "condition":
      return { success: true, output: { passed: true } };
    case "action":
      return { success: true, output: { actionTaken: true } };
    case "approval":
      return { success: true, output: { approved: true } };
    case "end":
      return { success: true, output: { completed: true } };
    default:
      return { success: false, error: `Unknown node type: ${nodeType}` };
  }
}
