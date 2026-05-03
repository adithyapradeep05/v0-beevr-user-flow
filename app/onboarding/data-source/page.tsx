"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Brain,
  ArrowRight,
  Upload,
  FileText,
  Mail,
  MessageSquare,
  Sparkles,
  Check,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export const dynamic = "force-dynamic";

const sources = [
  {
    id: "drive",
    type: "drive" as const,
    icon: FileText,
    title: "Connect Google Drive",
    description: "Import folders and docs",
    action: "Connect Drive",
  },
  {
    id: "slack",
    type: "slack" as const,
    icon: MessageSquare,
    title: "Connect Slack",
    description: "Search channels and threads",
    action: "Connect Slack",
  },
  {
    id: "gmail",
    type: "gmail" as const,
    icon: Mail,
    title: "Connect Gmail",
    description: "Index selected labels or inboxes",
    action: "Connect Gmail",
  },
  {
    id: "notion",
    type: "notion" as const,
    icon: FileText,
    title: "Connect Notion",
    description: "Import pages and databases",
    action: "Connect Notion",
  },
  {
    id: "demo",
    type: "demo" as const,
    icon: Sparkles,
    title: "Use demo data",
    description: "Try Beevr immediately with sample data",
    action: "Use demo workspace",
  },
];

export default function DataSourcePage() {
  const router = useRouter();
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    // Get workspace ID from localStorage
    const storedWorkspaceId = localStorage.getItem("beevr_workspace_id");
    if (storedWorkspaceId) {
      setWorkspaceId(storedWorkspaceId);
    } else {
      // If no workspace ID, redirect to workspace setup
      router.push("/onboarding/workspace");
    }
  }, [router]);

  const handleSourceClick = async (sourceId: string, sourceType: string) => {
    if (!workspaceId) return;
    
    setConnecting(sourceId);
    setError(null);

    try {
      if (sourceType === "demo") {
        // For demo, just mark as selected without creating a data source
        setSelectedSources((prev) => [...prev, sourceId]);
        setConnecting(null);
        return;
      }

      // Check if source is already selected (toggle off)
      if (selectedSources.includes(sourceId)) {
        // Remove from selected sources (would also delete from DB in real app)
        setSelectedSources((prev) => prev.filter((id) => id !== sourceId));
        setConnecting(null);
        return;
      }

      // Create data source record in Supabase
      const { error: insertError } = await supabase
        .from("data_sources")
        .insert({
          workspace_id: workspaceId,
          type: sourceType,
          name: sources.find((s) => s.id === sourceId)?.title || sourceType,
          status: "pending",
        });

      if (insertError) {
        setError(insertError.message);
        setConnecting(null);
        return;
      }

      setSelectedSources((prev) => [...prev, sourceId]);
    } catch (err) {
      setError("Failed to connect data source. Please try again.");
    } finally {
      setConnecting(null);
    }
  };

  const handleContinue = () => {
    router.push("/onboarding/invite");
  };

  const handleSkip = () => {
    router.push("/onboarding/invite");
  };

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="h-2 w-16 rounded-full bg-primary" />
          <div className="h-2 w-16 rounded-full bg-primary" />
          <div className="h-2 w-16 rounded-full bg-muted" />
          <div className="h-2 w-16 rounded-full bg-muted" />
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <Brain className="h-6 w-6 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            How do you want to start?
          </h1>
          <p className="text-muted-foreground mt-1">
            Connect your first data source to power your company brain
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {error}
          </div>
        )}

        {/* Sources */}
        <div className="space-y-4 mb-8">
          {sources.map((source) => {
            const isSelected = selectedSources.includes(source.id);
            const isConnecting = connecting === source.id;

            return (
              <div
                key={source.id}
                className={`bg-card rounded-xl border p-6 transition-all ${
                  isSelected
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {isSelected ? (
                      <Check className="h-6 w-6" />
                    ) : (
                      <source.icon className="h-6 w-6" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground">
                      {source.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {source.description}
                    </p>
                  </div>
                  <Button
                    variant={isSelected ? "secondary" : "outline"}
                    onClick={() => handleSourceClick(source.id, source.type)}
                    disabled={isConnecting}
                  >
                    {isConnecting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Connecting...
                      </>
                    ) : isSelected ? (
                      "Connected"
                    ) : (
                      source.action
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={handleContinue}
            className="flex-1 h-11"
            disabled={selectedSources.length === 0}
          >
            Continue
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            onClick={handleSkip}
            className="text-muted-foreground"
          >
            Skip for now
          </Button>
        </div>
      </div>
    </div>
  );
}
