import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get user's profile with current workspace
  const { data: profile } = await supabase
    .from("profiles")
    .select("current_workspace_id")
    .eq("id", user.id)
    .single();

  if (!profile?.current_workspace_id) {
    return NextResponse.json({ error: "No workspace found" }, { status: 400 });
  }

  // Get workspace members with profile data
  const { data: members, error } = await supabase
    .from("workspace_members")
    .select(`
      *,
      profile:profiles!workspace_members_user_id_fkey(
        id,
        first_name,
        last_name,
        email,
        avatar_url
      )
    `)
    .eq("workspace_id", profile.current_workspace_id)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(members || []);
}

export async function POST(request: Request) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Get user's profile with current workspace
  const { data: profile } = await supabase
    .from("profiles")
    .select("current_workspace_id")
    .eq("id", user.id)
    .single();

  if (!profile?.current_workspace_id) {
    return NextResponse.json({ error: "No workspace found" }, { status: 400 });
  }

  // Verify user is admin/owner
  const { data: membership } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", profile.current_workspace_id)
    .eq("user_id", user.id)
    .single();

  if (!membership || !["owner", "admin"].includes(membership.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { email, role = "member" } = body;

  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  // Validate role
  if (!["admin", "member", "viewer"].includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  // Find user by email
  const { data: invitedUser } = await supabase
    .from("profiles")
    .select("id, email")
    .eq("email", email)
    .single();

  if (!invitedUser) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Check if already a member
  const { data: existingMember } = await supabase
    .from("workspace_members")
    .select("id")
    .eq("workspace_id", profile.current_workspace_id)
    .eq("user_id", invitedUser.id)
    .single();

  if (existingMember) {
    return NextResponse.json({ error: "User is already a member" }, { status: 400 });
  }

  // Add member to workspace
  const { data: newMember, error } = await supabase
    .from("workspace_members")
    .insert({
      workspace_id: profile.current_workspace_id,
      user_id: invitedUser.id,
      role,
    })
    .select(`
      *,
      profile:profiles!workspace_members_user_id_fkey(
        id,
        first_name,
        last_name,
        email,
        avatar_url
      )
    `)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(newMember, { status: 201 });
}