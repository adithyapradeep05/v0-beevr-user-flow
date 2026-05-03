import { Composio } from 'composio-core';
import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// Initialize Composio client with API key
function getComposioClient() {
  const apiKey = process.env.COMPOSIO_API_KEY;
  if (!apiKey) {
    throw new Error('COMPOSIO_API_KEY is not set');
  }
  return new Composio({ apiKey });
}

// Available integrations supported by Composio
export const SUPPORTED_TOOLS = [
  { name: 'gmail', label: 'Gmail', icon: '📧', description: 'Email parsing and automation' },
  { name: 'googledrive', label: 'Google Drive', icon: '🔗', description: 'Document access and sync' },
  { name: 'googledocs', label: 'Google Docs', icon: '📄', description: 'Document editing and management' },
  { name: 'googlecalendar', label: 'Google Calendar', icon: '📅', description: 'Calendar and event management' },
  { name: 'googlemeet', label: 'Google Meet', icon: '🎥', description: 'Video meetings and conferencing' },
  { name: 'googlesheets', label: 'Google Sheets', icon: '📊', description: 'Spreadsheet data and automation' },
  { name: 'notion', label: 'Notion', icon: '📝', description: 'Database sync and content management' },
  { name: 'jira', label: 'Jira', icon: '🐙', description: 'Issue tracking and project management' },
] as const;

export type ToolName = typeof SUPPORTED_TOOLS[number]['name'];

/**
 * Get all connections for a specific user from the database
 */
export async function getUserConnections(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('user_connections')
    .select('*')
    .eq('user_id', userId);

  if (error) {
    console.error('Error fetching user connections:', error);
    return [];
  }

  return data || [];
}

/**
 * Get available connections from Composio for a user
 * Returns the redirect URL to initiate OAuth flow
 */
export async function initiateConnection(userId: string, toolName: ToolName) {
  const client = getComposioClient();

  try {
    // Initiate OAuth connection for the tool
    const connection = await client.connections.initiate({
      tool: toolName,
      redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/composio/oauth/callback`,
      entityId: userId,
    });

    return {
      connectionId: connection.id,
      redirectUrl: connection.redirectUrl,
      status: 'pending',
    };
  } catch (error) {
    console.error(`Error initiating ${toolName} connection:`, error);
    throw error;
  }
}

/**
 * Check the status of a connection in Composio
 */
export async function checkConnectionStatus(connectionId: string) {
  const client = getComposioClient();

  try {
    const connection = await client.connections.get(connectionId);

    return {
      status: connection.status,
      isConnected: connection.status === 'CONNECTED',
    };
  } catch (error) {
    console.error(`Error checking connection status for ${connectionId}:`, error);
    throw error;
  }
}

/**
 * Revoke/disconnect a connection
 */
export async function revokeConnection(connectionId: string) {
  const client = getComposioClient();

  try {
    await client.connections.revoke(connectionId);
    return { success: true };
  } catch (error) {
    console.error(`Error revoking connection ${connectionId}:`, error);
    throw error;
  }
}

/**
 * Save a connection to the database after successful OAuth
 */
export async function saveConnection(
  userId: string,
  composioConnectionId: string,
  toolName: string,
  status: string,
  metadata: Record<string, unknown> = {}
) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('user_connections')
    .upsert(
      {
        user_id: userId,
        composio_connection_id: composioConnectionId,
        tool_name: toolName,
        status,
        metadata_json: metadata,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'user_id,tool_name',
      }
    )
    .select()
    .single();

  if (error) {
    console.error('Error saving connection:', error);
    throw error;
  }

  return data;
}

/**
 * Delete a user's connection from the database
 */
export async function deleteConnection(userId: string, composioConnectionId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from('user_connections')
    .delete()
    .eq('user_id', userId)
    .eq('composio_connection_id', composioConnectionId);

  if (error) {
    console.error('Error deleting connection:', error);
    throw error;
  }

  return { success: true };
}
