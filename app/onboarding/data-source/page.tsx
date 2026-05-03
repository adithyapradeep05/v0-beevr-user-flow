"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Brain,
  ArrowRight,
  FileText,
  MessageSquare,
  Sparkles,
  Check,
  HardDrive,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

type SourceType = "google" | "slack" | "notion" | "upload" | "demo";

const sources = [
  {
    id: "google",
    type: "google" as const,
    icon: HardDrive,
    title: "Google Drive & Gmail",
    description: "Sync Drive files and Gmail messages later",
    action: "Choose Google",
  },
  {
    id: "slack",
    type: "slack" as const,
    icon: MessageSquare,
    title: "Connect Slack",
    description: "Search channels and threads",
    action: "Choose Slack",
  },
  {
    id: "notion",
    type: "notion" as const,
    icon: FileText,
    title: "Connect Notion",
    description: "Import pages and databases",
    action: "Choose Notion",
  },
  {
    id: "upload",
    type: "upload" as const,
    icon: Upload,
    title: "Upload documents",
    description: "Start with PDFs, docs, and text files",
    action: "Choose Upload",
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
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  const handleSourceClick = (sourceId: string, sourceType: SourceType) => {
    if (!workspaceId) return;

    setError(null);

    if (selectedSources.includes(sourceId)) {
      setSelectedSources((prev) => prev.filter((id) => id !== sourceId));
      return;
    }

    setSelectedSources((prev) =>
      sourceType === "demo"
        ? [sourceId]
        : [...prev.filter((id) => id !== "demo"), sourceId]
    );
  };

  const handleContinue = () => {
    localStorage.setItem(
      "beevr_onboarding_sources",
      JSON.stringify(selectedSources)
    );
    router.push("/onboarding/invite");
  };

  const handleSkip = () => {
    localStorage.removeItem("beevr_onboarding_sources");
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
            Choose how you want to power your company brain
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
                  >
                    {isSelected ? "Selected" : source.action}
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
