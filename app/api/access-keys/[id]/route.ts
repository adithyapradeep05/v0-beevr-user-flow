import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { buildAccessKeySetupInstructions } from '@/lib/access-key-setup'

export const dynamic = 'force-dynamic'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Get key with creator info
  const { data: key, error } = await supabase
    .from('access_keys')
    .select(`
      *,
      created_by_profile:profiles!created_by(id, first_name, last_name)
    `)
    .eq('id', id)
    .single()

  if (error || !key) {
    return NextResponse.json({ error: 'Access key not found' }, { status: 404 })
  }

  // Get user's workspaces to verify access
  const { data: membership } = await supabase
    .from('workspace_members')
    .select('workspace_id')
    .eq('user_id', user.id)
    .eq('workspace_id', key.workspace_id)
    .single()

  if (!membership) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 })
  }

  // Get activity logs
  const { data: logs } = await supabase
    .from('access_key_logs')
    .select('*')
    .eq('access_key_id', id)
    .order('created_at', { ascending: false })
    .limit(50)

  return NextResponse.json({
    key: {
      id: key.id,
      name: key.name,
      key_prefix: key.key_prefix,
      tool_type: key.tool_type,
      scope: key.scope,
      scope_team: key.scope_team,
      scope_collections: key.scope_collections,
      scope_docs: key.scope_docs,
      permission_level: key.permission_level,
      safety_level: key.safety_level,
      expires_at: key.expires_at,
      is_active: key.is_active,
      last_used_at: key.last_used_at,
      usage_count: key.usage_count,
      can_read_docs: key.can_read_docs,
      can_ask_brain: key.can_ask_brain,
      can_build_tools: key.can_build_tools,
      can_run_agents: key.can_run_agents,
      can_submit_approvals: key.can_submit_approvals,
      block_external_messages: key.block_external_messages,
      block_delete_data: key.block_delete_data,
      require_approval_tools: key.require_approval_tools,
      require_approval_agents: key.require_approval_agents,
      log_all_actions: key.log_all_actions,
      created_by: key.created_by,
      created_by_name: key.created_by_profile
        ? `${key.created_by_profile.first_name || ''} ${key.created_by_profile.last_name || ''}`.trim()
        : null,
      created_at: key.created_at,
    },
    setup: buildAccessKeySetupInstructions({
      name: key.name,
      key_prefix: key.key_prefix,
      tool_type: key.tool_type,
      permission_level: key.permission_level,
      safety_level: key.safety_level,
      scope: key.scope,
      expires_at: key.expires_at,
    }),
    logs: logs || [],
  })
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Check if user is workspace admin
  const { data: key } = await supabase
    .from('access_keys')
    .select('workspace_id')
    .eq('id', id)
    .single()

  if (!key) {
    return NextResponse.json({ error: 'Access key not found' }, { status: 404 })
  }

  const { data: membership } = await supabase
    .from('workspace_members')
    .select('role')
    .eq('workspace_id', key.workspace_id)
    .eq('user_id', user.id)
    .single()

  if (!membership || !['owner', 'admin'].includes(membership.role)) {
    return NextResponse.json({ error: 'Only workspace admins can update access keys' }, { status: 403 })
  }

  const body = await request.json()
  const updates: Record<string, any> = {}

  // Only allow updating certain fields
  if (typeof body.is_active === 'boolean') updates.is_active = body.is_active
  if (typeof body.name === 'string') updates.name = body.name
  if (typeof body.can_run_agents === 'boolean') updates.can_run_agents = body.can_run_agents
  if (typeof body.require_approval_tools === 'boolean') updates.require_approval_tools = body.require_approval_tools
  if (typeof body.require_approval_agents === 'boolean') updates.require_approval_agents = body.require_approval_agents

  updates.updated_at = new Date().toISOString()

  const { data: updated, error } = await supabase
    .from('access_keys')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Log the update
  await supabase
    .from('access_key_logs')
    .insert({
      access_key_id: id,
      action: 'updated',
      details: updates,
    })

  return NextResponse.json({ key: updated })
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Check if user is workspace admin
  const { data: key } = await supabase
    .from('access_keys')
    .select('workspace_id')
    .eq('id', id)
    .single()

  if (!key) {
    return NextResponse.json({ error: 'Access key not found' }, { status: 404 })
  }

  const { data: membership } = await supabase
    .from('workspace_members')
    .select('role')
    .eq('workspace_id', key.workspace_id)
    .eq('user_id', user.id)
    .single()

  if (!membership || !['owner', 'admin'].includes(membership.role)) {
    return NextResponse.json({ error: 'Only workspace admins can delete access keys' }, { status: 403 })
  }

  const { error } = await supabase
    .from('access_keys')
    .delete()
    .eq('id', id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
