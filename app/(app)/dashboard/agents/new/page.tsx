"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Sparkles,
  Bot,
  Webhook,
  Calendar,
  MessageSquare,
  Play,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type TriggerType = "Webhook" | "Schedule" | "Chat";

const triggerOptions: { value: TriggerType; icon: typeof Webhook; label: string }[] = [
  { value: "Webhook", icon: Webhook, label: "Webhook" },
  { value: "Schedule", icon: Calendar, label: "Schedule" },
  { value: "Chat", icon: MessageSquare, label: "Chat" },
];

// Node data for the visual canvas
const nodes = [
  { id: "trigger", label: "Trigger", color: "#f59e0b", borderColor: "#f59e0b", icon: Webhook },
  { id: "query", label: "Query", color: "#3b82f6", borderColor: "#3b82f6", icon: Bot },
  { id: "reason", label: "Reason", color: "#a855f7", borderColor: "#a855f7", icon: Bot },
  { id: "condition", label: "Condition", color: "#eab308", borderColor: "#eab308", icon: Bot },
  { id: "action", label: "Action", color: "#22c55e", borderColor: "#22c55e", icon: Bot },
  { id: "output", label: "Output", color: "#71717a", borderColor: "#71717a", icon: Bot },
];

const steps = [
  "Receive webhook trigger with customer email data",
  "Query knowledge base for relevant answers",
  "Analyze context using AI reasoning",
  "Check if confidence threshold is met",
  "Send draft response to approval queue",
  "Deliver final response to customer",
];

interface PlanData {
  name: string;
  triggerType: TriggerType;
}

export default function NewAgentPage() {
  const [description, setDescription] = useState("");
  const [triggerType, setTriggerType] = useState<TriggerType>("Webhook");
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPlan, setShowPlan] = useState(false);
  const [planData, setPlanData] = useState<PlanData | null>(null);

  const handleGenerate = async () => {
    setIsGenerating(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setPlanData({
      name: "Customer Response Agent",
      triggerType,
    });
    setShowPlan(true);
    setIsGenerating(false);
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#0a0a0a" }}>
      {/* Header */}
      <div
        className="border-b px-6 py-4 flex items-center gap-4"
        style={{ borderColor: "#262626", backgroundColor: "#141414" }}
      >
        <Link href="/dashboard/agents">
          <Button
            variant="ghost"
            size="icon"
            className="text-zinc-400 hover:text-white hover:bg-zinc-800"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Create Agent</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Describe what you want to automate
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto p-6">
        {!showPlan ? (
          <>
            {/* Description textarea */}
            <div className="mb-6">
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g., Automatically respond to customer support emails within 1 hour with answers from our knowledge base"
                className="min-h-48 text-base resize-none border-zinc-700 bg-zinc-900 text-white placeholder:text-zinc-500 focus:ring-amber-500 focus:ring-offset-2 focus:ring-offset-zinc-900"
                style={{
                  outline: "none",
                  boxShadow: description ? "0 0 0 2px #f59e0b40" : undefined,
                }}
              />
            </div>

            {/* Generate button */}
            <div className="flex justify-center mb-8">
              <Button
                onClick={handleGenerate}
                disabled={!description || isGenerating}
                className="text-black font-semibold px-8"
                style={{ backgroundColor: "#f59e0b" }}
              >
                {isGenerating ? (
                  <>
                    <Sparkles className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Agent
                  </>
                )}
              </Button>
            </div>
          </>
        ) : (
          <>
            {/* Generated Plan Card */}
            <Card
              className="mb-8 border-zinc-700"
              style={{ backgroundColor: "#1a1a1a" }}
            >
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-xl"
                    style={{ backgroundColor: "#f59e0b20" }}
                  >
                    <Bot className="h-6 w-6" style={{ color: "#f59e0b" }} />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-white text-lg">
                      {planData?.name}
                    </CardTitle>
                    <p className="text-sm text-zinc-400">
                      AI-powered agent for customer response automation
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Trigger Type Selector */}
                <div>
                  <label className="text-sm font-medium text-zinc-300 mb-3 block">
                    Trigger Type
                  </label>
                  <div className="flex gap-3">
                    {triggerOptions.map((option) => {
                      const Icon = option.icon;
                      const isSelected = triggerType === option.value;
                      return (
                        <button
                          key={option.value}
                          onClick={() => setTriggerType(option.value)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${
                            isSelected
                              ? "border-amber-500 bg-amber-500/10 text-amber-400"
                              : "border-zinc-700 bg-zinc-800/50 text-zinc-400 hover:border-zinc-600"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Steps */}
                <div>
                  <h3 className="text-sm font-medium text-zinc-300 mb-3">
                    Steps
                  </h3>
                  <ol className="space-y-2">
                    {steps.map((step, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-3 text-sm text-zinc-400"
                      >
                        <div
                          className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium"
                          style={{ backgroundColor: "#262626", color: "#a1a1aa" }}
                        >
                          {i + 1}
                        </div>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              </CardContent>
            </Card>

            {/* Visual Node Canvas */}
            <Card
              className="mb-8 border-zinc-700 overflow-hidden"
              style={{ backgroundColor: "#1a1a1a" }}
            >
              <CardHeader className="border-b" style={{ borderColor: "#262626" }}>
                <CardTitle className="text-white text-base">
                  Agent Flow
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="relative">
                  {/* SVG Connections */}
                  <svg
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    style={{ zIndex: 0 }}
                  >
                    <defs>
                      <marker
                        id="arrowhead"
                        markerWidth="10"
                        markerHeight="7"
                        refX="9"
                        refY="3.5"
                        orient="auto"
                      >
                        <polygon
                          points="0 0, 10 3.5, 0 7"
                          fill="#52525b"
                        />
                      </marker>
                    </defs>
                    {[0, 1, 2, 3, 4].map((i) => (
                      <line
                        key={i}
                        x1={`${15 + i * 17}%`}
                        y1="50%"
                        x2={`${32 + i * 17}%`}
                        y2="50%"
                        stroke="#52525b"
                        strokeWidth="2"
                        markerEnd="url(#arrowhead)"
                      />
                    ))}
                  </svg>

                  {/* Nodes */}
                  <div className="relative flex items-center justify-between">
                    {nodes.map((node) => (
                      <div
                        key={node.id}
                        className="flex flex-col items-center"
                        style={{ zIndex: 1 }}
                      >
                        <div
                          className="flex items-center justify-center w-24 h-12 rounded-lg border-2 bg-zinc-900"
                          style={{
                            borderColor: node.borderColor,
                            backgroundColor: `${node.color}15`,
                          }}
                        >
                          <span
                            className="text-xs font-medium"
                            style={{ color: node.color }}
                          >
                            {node.label}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Bottom Sticky Bar */}
            <div
              className="fixed bottom-0 left-0 right-0 border-t px-6 py-4 flex items-center justify-between"
              style={{
                backgroundColor: "#141414",
                borderColor: "#262626",
              }}
            >
              <Button
                variant="outline"
                className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                <Play className="h-4 w-4 mr-2" />
                Test
              </Button>
              <Button
                className="text-black font-semibold"
                style={{ backgroundColor: "#f59e0b" }}
              >
                Activate Agent
              </Button>
            </div>

            {/* Spacer for sticky bar */}
            <div className="h-24" />
          </>
        )}
      </div>
    </div>
  );
}