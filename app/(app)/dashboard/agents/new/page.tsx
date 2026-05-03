"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Bot,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Loader2,
  Shield,
  Database,
  Clock,
  AlertTriangle,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function NewAgentPage() {
  const router = useRouter();
  const [step, setStep] = useState<"prompt" | "plan">("prompt");
  const [prompt, setPrompt] = useState("");
  const [teamSpace, setTeamSpace] = useState("");
  const [dataAccess, setDataAccess] = useState("");
  const [riskMode, setRiskMode] = useState("safe");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    setIsGenerating(true);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setStep("plan");
    setIsGenerating(false);
  };

  const handleCreateWorkflow = () => {
    router.push("/dashboard/agents/complaint-watchdog/canvas");
  };

  if (step === "plan") {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={() => setStep("prompt")}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Agent Plan</h1>
            <p className="text-muted-foreground">
              Review and customize before building
            </p>
          </div>
        </div>

        {/* Plan Card */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Bot className="h-6 w-6" />
              </div>
              <div>
                <CardTitle>Customer Complaint Watchdog</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Finds urgent customer complaints and posts summaries to Slack
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Schedule */}
            <div className="flex items-center gap-4 p-4 rounded-lg bg-muted">
              <Clock className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-medium text-foreground">Runs</p>
                <p className="text-sm text-muted-foreground">
                  Every weekday at 9 AM
                </p>
              </div>
            </div>

            {/* Data Sources */}
            <div>
              <h3 className="font-medium text-foreground mb-3 flex items-center gap-2">
                <Database className="h-4 w-4" />
                Uses
              </h3>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">Gmail support label</Badge>
                <Badge variant="secondary">Slack #support</Badge>
                <Badge variant="secondary">Support Knowledge Base</Badge>
              </div>
            </div>

            {/* Steps */}
            <div>
              <h3 className="font-medium text-foreground mb-3">Steps</h3>
              <ol className="space-y-2">
                {[
                  "Find customer messages from the last 24 hours",
                  "Detect complaints and urgent issues",
                  "Group issues by theme",
                  "Identify affected customers",
                  "Post summary to #support",
                  "Flag urgent issues separately",
                ].map((step, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-3 text-sm text-muted-foreground"
                  >
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs font-medium">
                      {i + 1}
                    </div>
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            {/* Approvals */}
            <div>
              <h3 className="font-medium text-foreground mb-3 flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Approvals
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-success">
                  <Check className="h-4 w-4" />
                  Internal Slack post: automatic
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <AlertTriangle className="h-4 w-4" />
                  External customer replies: not allowed
                </div>
              </div>
            </div>

            {/* Warnings */}
            <div className="p-4 rounded-lg bg-warning/10 border border-warning/30">
              <h3 className="font-medium text-warning mb-2 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Warnings
              </h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>This agent reads customer emails</li>
                <li>This agent writes to Slack</li>
                <li>This agent does not send external emails</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-3">
          <Button onClick={handleCreateWorkflow} className="flex-1">
            Generate visual workflow
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
          <Button variant="outline" onClick={() => setStep("prompt")}>
            Edit prompt
          </Button>
          <Button variant="ghost">Cancel</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/dashboard/agents">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Create Agent</h1>
          <p className="text-muted-foreground">
            Describe what you want to automate in plain English
          </p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardContent className="p-6 space-y-6">
          {/* Prompt */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              What should this agent do?
            </label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Every weekday, check customer emails for complaints, summarize urgent issues, and post them in #support."
              className="min-h-32 text-base"
            />
          </div>

          {/* Settings */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Team space
              </label>
              <Select value={teamSpace} onValueChange={setTeamSpace}>
                <SelectTrigger>
                  <SelectValue placeholder="Select team" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="support">Support</SelectItem>
                  <SelectItem value="sales">Sales</SelectItem>
                  <SelectItem value="product">Product</SelectItem>
                  <SelectItem value="founders">Founders</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Data access
              </label>
              <Select value={dataAccess} onValueChange={setDataAccess}>
                <SelectTrigger>
                  <SelectValue placeholder="Select access" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="team">Team data only</SelectItem>
                  <SelectItem value="workspace">Whole workspace</SelectItem>
                  <SelectItem value="custom">Custom selection</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Risk Mode */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-3">
              Risk mode
            </label>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                {
                  id: "safe",
                  name: "Safe / Draft only",
                  description: "Agent can only read and draft",
                  color: "border-success",
                },
                {
                  id: "internal",
                  name: "Internal actions allowed",
                  description: "Can post to Slack, create docs",
                  color: "border-warning",
                },
                {
                  id: "approval",
                  name: "External with approval",
                  description: "External actions need approval",
                  color: "border-orange-500",
                },
                {
                  id: "auto",
                  name: "Fully autonomous",
                  description: "Admin only. No approval needed.",
                  color: "border-destructive",
                },
              ].map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setRiskMode(mode.id)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    riskMode === mode.id
                      ? `${mode.color} bg-muted`
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <p className="font-medium text-foreground text-sm">
                    {mode.name}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {mode.description}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <Button
            onClick={handleGenerate}
            className="w-full h-12"
            disabled={!prompt || isGenerating}
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating agent...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Generate agent
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
