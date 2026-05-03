import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  let next = searchParams.get("next") ?? "/onboarding/workspace";

  if (code) {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.exchangeCodeForSession(code);

    if (!authError && user) {
      // Check if profile exists
      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", user.id)
        .single();

      // Auto-create profile if it doesn't exist
      if (!existingProfile) {
        const fullName = user.user_metadata?.full_name?.split(" ") || [];
        const firstName = user.user_metadata?.first_name || fullName[0] || null;
        const lastName = user.user_metadata?.last_name || fullName.slice(1).join(" ") || null;

        await supabase.from("profiles").insert({
          id: user.id,
          email: user.email,
          first_name: firstName,
          last_name: lastName,
          avatar_url: user.user_metadata?.avatar_url || null,
        });
      }

      // Check if user has any workspaces
      const { data: workspaces } = await supabase
        .from("workspace_members")
        .select("workspace_id")
        .eq("user_id", user.id);

      // If no workspaces, create default workspace
      if (!workspaces || workspaces.length === 0) {
        const emailUsername = user.email?.split("@")[0]?.replace(/[^a-z0-9]/gi, "-").toLowerCase() || "personal";
        const workspaceName = user.user_metadata?.full_name ? `${user.user_metadata.full_name.split(" ")[0]}'s Workspace` : "My Workspace";

        const { data: workspace } = await supabase
          .from("workspaces")
          .insert({
            name: workspaceName,
            slug: `${emailUsername}-${Date.now().toString(36)}`,
            owner_id: user.id,
          })
          .select()
          .single();

        if (workspace) {
          // Add user as workspace owner
          await supabase.from("workspace_members").insert({
            workspace_id: workspace.id,
            user_id: user.id,
            role: "owner",
          });

          // Update profile with current workspace
          await supabase
            .from("profiles")
            .update({ current_workspace_id: workspace.id })
            .eq("id", user.id);
        }
      }

      // Check onboarding completion
      const { data: profile } = await supabase
        .from("profiles")
        .select("onboarding_completed, current_workspace_id")
        .eq("id", user.id)
        .single();

      // If onboarding not completed or no workspace, go to onboarding
      if (!profile?.onboarding_completed || !profile?.current_workspace_id) {
        next = "/onboarding/workspace";
      } else {
        next = "/dashboard";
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
