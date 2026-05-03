import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { revokeConnection, deleteConnection } from '@/lib/composio/client';

// DELETE /api/composio/connections/[id] - Revoke a connection
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    // Get the connection from database to verify ownership
    const { data: connection } = await supabase
      .from('user_connections')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single();

    if (!connection) {
      return NextResponse.json(
        { error: 'Connection not found' },
        { status: 404 }
      );
    }

    // Revoke the connection in Composio
    await revokeConnection(connection.composio_connection_id);

    // Delete the connection from database
    await deleteConnection(user.id, connection.composio_connection_id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error revoking connection:', error);
    return NextResponse.json(
      { error: 'Failed to revoke connection' },
      { status: 500 }
    );
  }
}
