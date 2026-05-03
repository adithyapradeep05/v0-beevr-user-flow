#!/bin/bash
# Beevr Deployment Script for Railway

set -e

echo "🚀 Deploying Beevr to Railway..."

# Check if railway CLI is installed
if command -v railway &> /dev/null; then
    echo "Using Railway CLI..."

    # Login with token
    railway login --token 4eedd373-a08c-41d9-8526-92641480f5a4

    # Create new project
    railway init --project v0beevrhackathon --no-interactive 2>/dev/null || true

    # Set environment variables
    railway variables set MINIMAX_API_KEY="$MINIMAX_API_KEY"
    railway variables set NEXT_PUBLIC_SUPABASE_URL="$NEXT_PUBLIC_SUPABASE_URL"
    railway variables set NEXT_PUBLIC_SUPABASE_ANON_KEY="$NEXT_PUBLIC_SUPABASE_ANON_KEY"
    railway variables set SUPABASE_SERVICE_ROLE_KEY="$SUPABASE_SERVICE_ROLE_KEY"
    railway variables set OPENAI_API_KEY="$OPENAI_API_KEY"

    # Deploy
    railway up
else
    echo "Railway CLI not found. Installing..."
    npm install -g @railway/cli

    railway login --token 4eedd373-a08c-41d9-8526-92641480f5a4
    railway init --project v0beevrhackathon --no-interactive 2>/dev/null || true

    railway variables set MINIMAX_API_KEY="$MINIMAX_API_KEY"
    railway variables set NEXT_PUBLIC_SUPABASE_URL="$NEXT_PUBLIC_SUPABASE_URL"
    railway variables set NEXT_PUBLIC_SUPABASE_ANON_KEY="$NEXT_PUBLIC_SUPABASE_ANON_KEY"
    railway variables set SUPABASE_SERVICE_ROLE_KEY="$SUPABASE_SERVICE_ROLE_KEY"

    railway up
fi

echo "✅ Deployment complete!"
