import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  getUserConnections,
  initiateConnection,
  SUPPORTED_TOOLS,
  type ToolName,
} from '@/lib/composio/client';

// GET /api/composio/connections - List user's connections
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's connections from database
    const connections = await getUserConnections(user.id);

    // Map connections with tool info
    const connectedTools = connections.map((conn) => {
      const toolInfo = SUPPORTED_TOOLS.find((t) => t.name === conn.tool_name);
      return {
        id: conn.id,
        composioConnectionId: conn.composio_connection_id,
        toolName: conn.tool_name,
        toolLabel: toolInfo?.label || conn.tool_name,
        toolIcon: toolInfo?.icon || '🔌',
        status: conn.status,
        metadata: conn.metadata_json,
        createdAt: conn.created_at,
      };
    });

    // Get available tools with connection status
    const availableTools = SUPPORTED_TOOLS.map((tool) => {
      const connection = connectedTools.find((c) => c.toolName === tool.name);
      return {
        ...tool,
        isConnected: !!connection,
        connection: connection || null,
      };
    });

    return NextResponse.json({
      connections: connectedTools,
      availableTools,
    });
  } catch (error) {
    console.error('Error fetching connections:', error);
    return NextResponse.json(
      { error: 'Failed to fetch connections' },
      { status: 500 }
    );
  }
}

// POST /api/composio/connections - Initiate a new connection
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { toolName } = body as { toolName: ToolName };

    // Validate tool name
    if (!toolName || !SUPPORTED_TOOLS.some((t) => t.name === toolName)) {
      return NextResponse.json(
        { error: 'Invalid or missing tool name' },
        { status: 400 }
      );
    }

    // Check if user already has a connection for this tool
    const existingConnections = await getUserConnections(user.id);
    const existing = existingConnections.find((c) => c.tool_name === toolName);

    if (existing) {
      return NextResponse.json(
        { error: 'Connection already exists for this tool. Please disconnect first.' },
        { status: 409 }
      );
    }

    // Initiate OAuth flow
    const result = await initiateConnection(user.id, toolName);

    return NextResponse.json({
      connectionId: result.connectionId,
      redirectUrl: result.redirectUrl,
      status: result.status,
    });
  } catch (error) {
    console.error('Error initiating connection:', error);
    return NextResponse.json(
      { error: 'Failed to initiate connection' },
      { status: 500 }
    );
  }
}
