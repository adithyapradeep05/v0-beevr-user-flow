"use client";

import { useState } from "react";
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
  const [isLoading, setIsLoading] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("");
  const [companySize, setCompanySize] = useState("");
  const [role, setRole] = useState("");
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);

  const handleContinue = async () => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    router.push("/onboarding/data-source");
  };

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
          <div className="space-y-2">
            <Label htmlFor="workspace">Workspace name</Label>
            <Input
              id="workspace"
              placeholder="acme"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="h-11"
            />
            <p className="text-xs text-muted-foreground">
              This will be your team&apos;s workspace URL: {workspaceName || "acme"}
              .beevr.io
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
            disabled={isLoading || !workspaceName}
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
