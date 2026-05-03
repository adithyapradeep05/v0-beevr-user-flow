/**
 * OAuth utility functions for data source connectors
 * Handles token storage, encryption, and refresh logic
 */

import { createClient } from "@/lib/supabase/server";

export interface SourceCredentials {
  access_token: string;
  refresh_token?: string;
  expires_at?: number;
}

export interface GoogleTokens extends SourceCredentials {
  scope: string;
}

export interface SlackTokens extends SourceCredentials {
  team_id?: string;
  team_name?: string;
}

export interface NotionTokens extends SourceCredentials {
  workspace_id?: string;
  workspace_name?: string;
  workspace_icon?: string;
}

export interface SourceRecord {
  id: string;
  user_id: string;
  workspace_id: string;
  type: "google" | "slack" | "notion";
  credentials: SourceCredentials;
  metadata: Record<string, unknown>;
  status: "active" | "error" | "disconnected";
  last_sync_at: string | null;
  sync_errors: number;
  created_at: string;
  updated_at: string;
}

// Simple token encryption (in production, use proper key management)
const ENCRYPTION_KEY = process.env.TOKEN_ENCRYPTION_KEY || "dev-key-change-in-production";

export function encryptToken(token: string): string {
  // Simple base64 encoding for development - use proper AES encryption in production
  return Buffer.from(token).toString("base64");
}

export function decryptToken(encrypted: string): string {
  return Buffer.from(encrypted, "base64").toString("utf8");
}

export async function storeSourceCredentials(
  userId: string,
  workspaceId: string,
  type: "google" | "slack" | "notion",
  credentials: SourceCredentials,
  metadata: Record<string, unknown> = {}
): Promise<string> {
  const supabase = await createClient();

  const encryptedCredentials = {
    access_token: encryptToken(credentials.access_token),
    refresh_token: credentials.refresh_token
      ? encryptToken(credentials.refresh_token)
      : undefined,
    expires_at: credentials.expires_at,
  };

  // Check if source already exists for this user/workspace
  const { data: existing } = await supabase
    .from("sources")
    .select("id")
    .eq("user_id", userId)
    .eq("workspace_id", workspaceId)
    .eq("type", type)
    .single();

  if (existing) {
    // Update existing source
    const { data, error } = await supabase
      .from("sources")
      .update({
        credentials: encryptedCredentials,
        metadata,
        status: "active",
        updated_at: new Date().toISOString(),
      })
      .eq("id", existing.id)
      .select("id")
      .single();

    if (error) throw error;
    return data.id;
  }

  // Create new source
  const { data, error } = await supabase
    .from("sources")
    .insert({
      user_id: userId,
      workspace_id: workspaceId,
      type,
      credentials: encryptedCredentials,
      metadata,
      status: "active",
    })
    .select("id")
    .single();

  if (error) throw error;
  return data.id;
}

export async function getSourceCredentials(
  userId: string,
  workspaceId: string,
  type: "google" | "slack" | "notion"
): Promise<SourceCredentials | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("sources")
    .select("credentials, expires_at")
    .eq("user_id", userId)
    .eq("workspace_id", workspaceId)
    .eq("type", type)
    .single();

  if (error || !data) return null;

  return {
    access_token: decryptToken(data.credentials.access_token),
    refresh_token: data.credentials.refresh_token
      ? decryptToken(data.credentials.refresh_token)
      : undefined,
    expires_at: data.expires_at,
  };
}

export async function updateSourceSyncStatus(
  sourceId: string,
  status: "active" | "error" | "disconnected",
  errorCount?: number
): Promise<void> {
  const supabase = await createClient();

  await supabase
    .from("sources")
    .update({
      status,
      last_sync_at: new Date().toISOString(),
      sync_errors: errorCount ?? 0,
      updated_at: new Date().toISOString(),
    })
    .eq("id", sourceId);
}

export async function deleteSource(
  userId: string,
  workspaceId: string,
  type: "google" | "slack" | "notion"
): Promise<void> {
  const supabase = await createClient();

  await supabase
    .from("sources")
    .delete()
    .eq("user_id", userId)
    .eq("workspace_id", workspaceId)
    .eq("type", type);
}

export async function getConnectedSources(workspaceId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("sources")
    .select("*")
    .eq("workspace_id", workspaceId)
    .eq("status", "active");

  if (error) throw error;
  return data;
}

// Google OAuth helpers
export function getGoogleAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/sources/google/callback`,
    response_type: "code",
    scope: [
      "https://www.googleapis.com/auth/drive.readonly",
      "https://www.googleapis.com/auth/gmail.readonly",
      "https://www.googleapis.com/auth/userinfo.email",
      "https://www.googleapis.com/auth/userinfo.profile",
    ].join(" "),
    access_type: "offline",
    prompt: "consent",
    state,
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeGoogleCode(code: string): Promise<GoogleTokens> {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/sources/google/callback`,
      grant_type: "authorization_code",
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Google token exchange failed: ${error.error_description}`);
  }

  const data = await response.json();

  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Date.now() + data.expires_in * 1000,
    scope: data.scope,
  };
}

export async function refreshGoogleToken(refreshToken: string): Promise<GoogleTokens> {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: refreshToken,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      grant_type: "refresh_token",
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Google token refresh failed: ${error.error_description}`);
  }

  const data = await response.json();

  return {
    access_token: data.access_token,
    refresh_token: refreshToken, // Refresh token doesn't change
    expires_at: Date.now() + data.expires_in * 1000,
    scope: data.scope,
  };
}

// Slack OAuth helpers
export function getSlackAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.SLACK_CLIENT_ID!,
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/sources/slack/callback`,
    scope: [
      "channels:read",
      "chat:write",
      "groups:read",
      "im:read",
      "mpim:read",
      "users:read",
    ].join(" "),
    state,
  });

  return `https://slack.com/oauth/v2/authorize?${params.toString()}`;
}

export async function exchangeSlackCode(code: string): Promise<SlackTokens> {
  const response = await fetch("https://slack.com/api/oauth.v2.access", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.SLACK_CLIENT_ID!,
      client_secret: process.env.SLACK_CLIENT_SECRET!,
      redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/sources/slack/callback`,
    }),
  });

  const data = await response.json();

  if (!data.ok) {
    throw new Error(`Slack OAuth failed: ${data.error}`);
  }

  return {
    access_token: data.authed_user.access_token,
    refresh_token: data.authed_user.refresh_token,
    expires_at: data.authed_user.expires_at
      ? data.authed_user.expires_at * 1000
      : undefined,
    team_id: data.team?.id,
    team_name: data.team?.name,
  };
}

// Notion OAuth helpers
export function getNotionAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.NOTION_CLIENT_ID!,
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/sources/notion/callback`,
    response_type: "code",
    owner: "user",
    state,
  });

  return `https://api.notion.com/v1/oauth/authorize?${params.toString()}`;
}

export async function exchangeNotionCode(code: string): Promise<NotionTokens> {
  const credentials = Buffer.from(
    `${process.env.NOTION_CLIENT_ID}:${process.env.NOTION_CLIENT_SECRET}`
  ).toString("base64");

  const response = await fetch("https://api.notion.com/v1/oauth/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${credentials}`,
    },
    body: JSON.stringify({
      grant_type: "authorization_code",
      code,
      redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/api/sources/notion/callback`,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Notion token exchange failed: ${error.error_description || error.error}`);
  }

  const data = await response.json();

  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: data.expires_at ? data.expires_at * 1000 : undefined,
    workspace_id: data.workspace_id,
    workspace_name: data.workspace_name,
    workspace_icon: data.workspace_icon,
  };
}