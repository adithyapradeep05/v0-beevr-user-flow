import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateAPIKey, hashAPIKey, getKeyPrefix } from '@/lib/api-keys'
import { buildAccessKeySetupInstructions } from '@/lib/access-key-setup'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Get user's current workspace
  const { data: profile } = await supabase
    .from('profiles')
    .select('current_workspace_id')
    .eq('id', user.id)
    .single()

  if (!profile?.current_workspace_id) {
    return NextResponse.json({ error: 'No workspace found' }, { status: 400 })
  }

  const { data: keys, error } = await supabase
    .from('access_keys')
    .select(`
      *,
      created_by_profile:profiles!created_by(id, first_name, last_name)
    `)
    .eq('workspace_id', profile.current_workspace_id)
    .order('created_at', { ascending: false })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Don't expose the full key hash, just the prefix
  const safeKeys = keys?.map(key => ({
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
  }))

  return NextResponse.json({ keys: safeKeys })
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Get user's current workspace
  const { data: profile } = await supabase
    .from('profiles')
    .select('current_workspace_id')
    .eq('id', user.id)
    .single()

  if (!profile?.current_workspace_id) {
    return NextResponse.json({ error: 'No workspace found' }, { status: 400 })
  }

  // Check if user is workspace owner/admin
  const { data: membership } = await supabase
    .from('workspace_members')
    .select('role')
    .eq('workspace_id', profile.current_workspace_id)
    .eq('user_id', user.id)
    .single()

  if (!membership || !['owner', 'admin'].includes(membership.role)) {
    return NextResponse.json({ error: 'Only workspace admins can create access keys' }, { status: 403 })
  }

  try {
    const body = await request.json()
    const {
      name,
      tool_type,
      scope = 'whole_workspace',
      scope_team,
      scope_collections,
      scope_docs,
      permission_level,
      safety_level = 'balanced',
      expires_in_days = 30,
      can_read_docs,
      can_ask_brain,
      can_build_tools,
      can_run_agents,
      can_submit_approvals,
      block_external_messages,
      block_delete_data,
      require_approval_tools,
      require_approval_agents,
      log_all_actions = true,
    } = body

    // Validate required fields
    if (!name || !tool_type || !permission_level) {
      return NextResponse.json({
        error: 'Missing required fields: name, tool_type, permission_level'
      }, { status: 400 })
    }

    // Generate the API key
    const apiKey = generateAPIKey()
    const keyHash = hashAPIKey(apiKey)
    const keyPrefix = getKeyPrefix(apiKey)

    // Calculate expiration
    const expiresAt = expires_in_days
      ? new Date(Date.now() + expires_in_days * 24 * 60 * 60 * 1000).toISOString()
      : null
    const capabilities = capabilitiesForPermissionLevel(permission_level)
    const safety = safetyDefaultsForLevel(safety_level)

    // Insert the access key
    const { data: newKey, error } = await supabase
      .from('access_keys')
      .insert({
        workspace_id: profile.current_workspace_id,
        name,
        key_hash: keyHash,
        key_prefix: keyPrefix,
        tool_type,
        scope,
        scope_team,
        scope_collections,
        scope_docs,
        permission_level,
        safety_level,
        expires_at: expiresAt,
        can_read_docs: can_read_docs ?? capabilities.can_read_docs,
        can_ask_brain: can_ask_brain ?? capabilities.can_ask_brain,
        can_build_tools: can_build_tools ?? capabilities.can_build_tools,
        can_run_agents: can_run_agents ?? capabilities.can_run_agents,
        can_submit_approvals: can_submit_approvals ?? capabilities.can_submit_approvals,
        block_external_messages: block_external_messages ?? safety.block_external_messages,
        block_delete_data: block_delete_data ?? true,
        require_approval_tools: require_approval_tools ?? safety.require_approval_tools,
        require_approval_agents: require_approval_agents ?? safety.require_approval_agents,
        log_all_actions,
        created_by: user.id,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Log the creation
    await supabase
      .from('access_key_logs')
      .insert({
        access_key_id: newKey.id,
        action: 'created',
        details: { tool_type, permission_level, scope },
      })

    // Return the full key only on creation (never again)
    return NextResponse.json({
      key: {
        id: newKey.id,
        name: newKey.name,
        key_prefix: newKey.key_prefix,
        full_key: apiKey, // Only returned once!
        tool_type: newKey.tool_type,
        scope: newKey.scope,
        permission_level: newKey.permission_level,
        safety_level: newKey.safety_level,
        expires_at: newKey.expires_at,
        created_at: newKey.created_at,
      },
      setup: buildAccessKeySetupInstructions({
        name: newKey.name,
        key_prefix: newKey.key_prefix,
        full_key: apiKey,
        tool_type: newKey.tool_type,
        permission_level: newKey.permission_level,
        safety_level: newKey.safety_level,
        scope: newKey.scope,
        expires_at: newKey.expires_at,
      }),
    })
  } catch (err) {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }
}

function capabilitiesForPermissionLevel(permissionLevel: string) {
  switch (permissionLevel) {
    case 'read_only':
      return {
        can_read_docs: true,
        can_ask_brain: true,
        can_build_tools: false,
        can_run_agents: false,
        can_submit_approvals: false,
      }
    case 'build_sandbox':
      return {
        can_read_docs: true,
        can_ask_brain: true,
        can_build_tools: true,
        can_run_agents: false,
        can_submit_approvals: true,
      }
    case 'create_drafts':
      return {
        can_read_docs: true,
        can_ask_brain: true,
        can_build_tools: true,
        can_run_agents: false,
        can_submit_approvals: true,
      }
    case 'run_approved':
      return {
        can_read_docs: true,
        can_ask_brain: true,
        can_build_tools: false,
        can_run_agents: true,
        can_submit_approvals: true,
      }
    case 'admin':
      return {
        can_read_docs: true,
        can_ask_brain: true,
        can_build_tools: true,
        can_run_agents: true,
        can_submit_approvals: true,
      }
    default:
      return {
        can_read_docs: true,
        can_ask_brain: true,
        can_build_tools: false,
        can_run_agents: false,
        can_submit_approvals: false,
      }
  }
}

function safetyDefaultsForLevel(safetyLevel: string) {
  switch (safetyLevel) {
    case 'trusted':
      return {
        block_external_messages: false,
        require_approval_tools: false,
        require_approval_agents: false,
      }
    case 'strict':
      return {
        block_external_messages: true,
        require_approval_tools: true,
        require_approval_agents: true,
      }
    case 'balanced':
    default:
      return {
        block_external_messages: true,
        require_approval_tools: true,
        require_approval_agents: true,
      }
  }
}
