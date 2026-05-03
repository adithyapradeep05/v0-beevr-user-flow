"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Brain,
  ArrowRight,
  Loader2,
  MessageSquare,
  Headphones,
  LineChart,
  FileText,
  BarChart3,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";

export const dynamic = "force-dynamic";

const goals = [
  {
    id: "ask",
    icon: MessageSquare,
    title: "Ask questions across company data",
    description: "Search and query all your connected sources",
  },
  {
    id: "support",
    icon: Headphones,
    title: "Build support agents",
    description: "Automate customer support workflows",
  },
  {
    id: "sales",
    icon: LineChart,
    title: "Build sales agents",
    description: "Automate sales follow-ups and outreach",
  },
  {
    id: "knowledge",
    icon: FileText,
    title: "Create internal knowledge base",
    description: "Organize and share team knowledge",
  },
  {
    id: "reports",
    icon: BarChart3,
    title: "Automate weekly reports",
    description: "Generate summaries and insights automatically",
  },
  {
    id: "demo",
    icon: Sparkles,
    title: "Try demo data",
    description: "Explore Beevr with sample data",
  },
];

export default function WorkspaceSetupPage() {
  const router = useRouter();
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [workspaceName, setWorkspaceName] = useState("");
  const [companySize, setCompanySize] = useState("");
  const [role, setRole] = useState("");
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);

  // Check if user is authenticated
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
      }
    };
    checkAuth();
  }, [supabase, router]);

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  const handleContinue = async () => {
    if (!workspaceName.trim()) {
      setError("Workspace name is required");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }

      const slug = generateSlug(workspaceName);

      // Create workspace
      const { data: workspace, error: workspaceError } = await supabase
        .from("workspaces")
        .insert({
          name: workspaceName.trim(),
          slug,
          owner_id: user.id,
        })
        .select()
        .single();

      if (workspaceError) {
        if (workspaceError.code === "23505") {
          setError("A workspace with this name already exists. Please choose a different name.");
        } else {
          setError(workspaceError.message);
        }
        setIsLoading(false);
        return;
      }

      // Add owner as workspace member
      const { error: memberError } = await supabase
        .from("workspace_members")
        .insert({
          workspace_id: workspace.id,
          user_id: user.id,
          role: "owner",
        });

      if (memberError) {
        setError(memberError.message);
        setIsLoading(false);
        return;
      }

      // Update user profile with metadata and mark onboarding as completed
      await supabase.auth.updateUser({
        data: {
          company_size: companySize,
          role: role,
          primary_goal: selectedGoal,
          current_workspace_id: workspace.id,
        },
      });

      // Mark onboarding as completed in profiles table
      await supabase
        .from("profiles")
        .update({
          onboarding_completed: true,
          current_workspace_id: workspace.id,
        })
        .eq("id", user.id);

      // Store workspace ID in localStorage for easy access
      localStorage.setItem("beevr_workspace_id", workspace.id);

      router.push("/onboarding/data-source");
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  const slug = generateSlug(workspaceName);

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="h-2 w-16 rounded-full bg-primary" />
          <div className="h-2 w-16 rounded-full bg-muted" />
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
            Create your workspace
          </h1>
          <p className="text-muted-foreground mt-1">
            Tell us about your team so we can personalize your experience
          </p>
        </div>

        {/* Form */}
        <div className="bg-card rounded-2xl border border-border p-8 shadow-lg space-y-6">
          {error && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="workspace">Workspace name</Label>
            <Input
              id="workspace"
              placeholder="Acme Inc"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="h-11"
            />
            <p className="text-xs text-muted-foreground">
              This will be your team&apos;s workspace URL: {slug || "acme"}.beevr.io
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Company size</Label>
              <Select value={companySize} onValueChange={setCompanySize}>
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Select size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Just me</SelectItem>
                  <SelectItem value="2-10">2-10</SelectItem>
                  <SelectItem value="11-50">11-50</SelectItem>
                  <SelectItem value="51-200">51-200</SelectItem>
                  <SelectItem value="200+">200+</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Your role</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="founder">Founder</SelectItem>
                  <SelectItem value="sales">Sales</SelectItem>
                  <SelectItem value="support">Support</SelectItem>
                  <SelectItem value="product">Product</SelectItem>
                  <SelectItem value="engineering">Engineering</SelectItem>
                  <SelectItem value="operations">Operations</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            <Label>Primary goal</Label>
            <div className="grid sm:grid-cols-2 gap-3">
              {goals.map((goal) => (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() => setSelectedGoal(goal.id)}
                  className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all ${
                    selectedGoal === goal.id
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-border hover:border-primary/50 hover:bg-muted/50"
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                      selectedGoal === goal.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    <goal.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground text-sm">
                      {goal.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {goal.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <Button
            onClick={handleContinue}
            className="w-full h-11"
            disabled={isLoading || !workspaceName.trim()}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                Continue
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
