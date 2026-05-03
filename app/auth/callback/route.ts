import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (!error) {
      // Get the authenticated user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      
      if (user && !userError) {
        // Check if profile exists
        const { data: existingProfile } = await supabase
          .from("profiles")
          .select("id")
          .eq("id", user.id)
          .single();
        
        // If profile doesn't exist, create it
        if (!existingProfile) {
          const { error: profileError } = await supabase
            .from("profiles")
            .insert({
              id: user.id,
              first_name: user.user_metadata?.first_name || null,
              last_name: user.user_metadata?.last_name || null,
              onboarding_completed: false,
            });
          
          if (profileError) {
            console.error("Error creating profile:", profileError);
          }
          
          // Create default workspace for new users
          const workspaceName = user.user_metadata?.first_name 
            ? `${user.user_metadata.first_name}'s Workspace` 
            : "My Workspace";
          
          const { data: workspace, error: workspaceError } = await supabase
            .from("workspaces")
            .insert({
              name: workspaceName,
              slug: `workspace-${user.id.slice(0, 8)}`,
              owner_id: user.id,
            })
            .select()
            .single();
          
          if (workspaceError) {
            console.error("Error creating workspace:", workspaceError);
          } else if (workspace) {
            // Add user as owner of the workspace
            const { error: memberError } = await supabase
              .from("workspace_members")
              .insert({
                workspace_id: workspace.id,
                user_id: user.id,
                role: "owner",
              });
            
            if (memberError) {
              console.error("Error adding workspace member:", memberError);
            }
            
            // Update user metadata with current workspace
            await supabase.auth.updateUser({
              data: {
                current_workspace_id: workspace.id,
              },
            });
            
            // Redirect to onboarding since this is a new user
            return NextResponse.redirect(`${origin}/onboarding/workspace`);
          }
        } else {
          // Profile exists - check if user has workspaces
          const { data: workspaces } = await supabase
            .from("workspace_members")
            .select("workspace_id")
            .eq("user_id", user.id);
          
          // If user has no workspaces, redirect to onboarding
          if (!workspaces || workspaces.length === 0) {
            return NextResponse.redirect(`${origin}/onboarding/workspace`);
          }
        }
      }
      
      const forwardedHost = request.headers.get("x-forwarded-host");
      const isLocalEnv = process.env.NODE_ENV === "development";
      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${next}`);
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`);
      } else {
        return NextResponse.redirect(`${origin}${next}`);
      }
    }
  }

  // Return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/error`);
}
