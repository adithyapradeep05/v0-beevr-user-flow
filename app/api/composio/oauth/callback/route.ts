import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { saveConnection, checkConnectionStatus } from '@/lib/composio/client';

/**
 * OAuth callback handler for Composio OAuth flow
 *
 * Composio redirects back to this endpoint after the user authorizes access.
 * This handler:
 * 1. Receives the authorization code from Composio
 * 2. Exchanges it for the connection details
 * 3. Updates the connection status in the database
 * 4. Redirects the user back to the settings page
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      // Redirect to login if not authenticated
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('redirect', '/dashboard/settings/integrations');
      return NextResponse.redirect(loginUrl);
    }

    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get('code');
    const connectionId = searchParams.get('connection_id');
    const tool = searchParams.get('tool');
    const error = searchParams.get('error');
    const errorDescription = searchParams.get('error_description');

    // Handle OAuth errors
    if (error) {
      console.error('Composio OAuth error:', error, errorDescription);
      const errorUrl = new URL('/dashboard/settings/integrations', request.url);
      errorUrl.searchParams.set('error', error);
      if (errorDescription) {
        errorUrl.searchParams.set('error_description', errorDescription);
      }
      return NextResponse.redirect(errorUrl);
    }

    // Validate required params
    if (!code || !connectionId || !tool) {
      console.error('Missing OAuth callback parameters');
      const errorUrl = new URL('/dashboard/settings/integrations', request.url);
      errorUrl.searchParams.set('error', 'missing_params');
      return NextResponse.redirect(errorUrl);
    }

    // Wait a moment for Composio to process the connection
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Check the actual connection status in Composio
    try {
      const statusResult = await checkConnectionStatus(connectionId);

      // Save/update connection in database
      await saveConnection(
        user.id,
        connectionId,
        tool,
        statusResult.isConnected ? 'CONNECTED' : 'PENDING',
        {
          code,
          status: statusResult.status,
          connectedAt: statusResult.isConnected ? new Date().toISOString() : null,
        }
      );
    } catch (statusError) {
      console.error('Error checking connection status:', statusError);
      // Still save the connection, mark as pending
      await saveConnection(
        user.id,
        connectionId,
        tool,
        'PENDING',
        {
          code,
          status: 'PENDING',
          error: statusError instanceof Error ? statusError.message : 'Unknown error',
        }
      );
    }

    // Redirect to settings page with success message
    const successUrl = new URL('/dashboard/settings/integrations', request.url);
    successUrl.searchParams.set('connected', tool);
    return NextResponse.redirect(successUrl);
  } catch (error) {
    console.error('OAuth callback error:', error);
    const errorUrl = new URL('/dashboard/settings/integrations', request.url);
    errorUrl.searchParams.set('error', 'callback_error');
    return NextResponse.redirect(errorUrl);
  }
}
