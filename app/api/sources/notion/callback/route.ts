import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { exchangeNotionCode, storeSourceCredentials, NotionTokens } from "@/lib/sources/oauth";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const error = searchParams.get("error");

    if (error) {
      return NextResponse.redirect(
        new URL(`/dashboard/sources?error=${encodeURIComponent(error)}`, process.env.NEXT_PUBLIC_APP_URL)
      );
    }

    if (!code || !state) {
      return NextResponse.redirect(
        new URL("/dashboard/sources?error=missing_params", process.env.NEXT_PUBLIC_APP_URL)
      );
    }

    // Decode state to get user and workspace info
    let stateData: { user_id: string; workspace_id: string };
    try {
      stateData = JSON.parse(Buffer.from(state, "base64").toString("utf8"));
    } catch {
      return NextResponse.redirect(
        new URL("/dashboard/sources?error=invalid_state", process.env.NEXT_PUBLIC_APP_URL)
      );
    }

    // Verify user session
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user || user.id !== stateData.user_id) {
      return NextResponse.redirect(
        new URL("/dashboard/sources?error=unauthorized", process.env.NEXT_PUBLIC_APP_URL)
      );
    }

    // Exchange code for tokens
    const tokens: NotionTokens = await exchangeNotionCode(code);

    // Get Notion user info
    const userResponse = await fetch("https://api.notion.com/v1/users/me", {
      headers: {
        Authorization: `Bearer ${tokens.access_token}`,
        "Notion-Version": "2022-06-28",
      },
    });
    const notionUser = await userResponse.json();

    // Store credentials in sources table
    await storeSourceCredentials(
      stateData.user_id,
      stateData.workspace_id,
      "notion",
      tokens,
      {
        workspace_id: tokens.workspace_id,
        workspace_name: tokens.workspace_name,
        workspace_icon: tokens.workspace_icon,
        user_id: notionUser.id,
        user_name: notionUser.name,
        user_avatar: notionUser.avatar_url,
      }
    );

    return NextResponse.redirect(
      new URL("/dashboard/sources?connected=notion", process.env.NEXT_PUBLIC_APP_URL)
    );
  } catch (error) {
    console.error("Notion callback error:", error);
    return NextResponse.redirect(
      new URL("/dashboard/sources?error=auth_failed", process.env.NEXT_PUBLIC_APP_URL)
    );
  }
}