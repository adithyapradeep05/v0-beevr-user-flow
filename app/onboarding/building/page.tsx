"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Check, Loader2, Sparkles, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const steps = [
  { id: 1, label: "Uploaded 12 docs", duration: 800 },
  { id: 2, label: "Extracted text from PDFs", duration: 1200 },
  { id: 3, label: "Chunked documents", duration: 1000 },
  { id: 4, label: "Created embeddings", duration: 1500 },
  { id: 5, label: "Found 18 customers", duration: 800 },
  { id: 6, label: "Found 6 recurring topics", duration: 1000 },
  { id: 7, label: "Ready to ask questions", duration: 500 },
];

const activities = [
  "Reading Support FAQ...",
  "Finding pricing mentions...",
  "Indexing Slack thread from #support...",
  "Analyzing customer feedback...",
  "Creating source map...",
  "Building knowledge graph...",
  "Optimizing search index...",
];

export default function BuildingBrainPage() {
  const router = useRouter();
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [currentActivity, setCurrentActivity] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [selectedSources, setSelectedSources] = useState<string[]>([]);

  useEffect(() => {
    const storedSources = localStorage.getItem("beevr_onboarding_sources");
    if (storedSources) {
      try {
        const parsedSources = JSON.parse(storedSources);
        if (Array.isArray(parsedSources)) {
          setSelectedSources(parsedSources);
        }
      } catch {
        setSelectedSources([]);
      }
    }

    let totalDelay = 0;

    steps.forEach((step, index) => {
      totalDelay += step.duration;
      setTimeout(() => {
        setCompletedSteps((prev) => [...prev, step.id]);
        if (index === steps.length - 1) {
          setIsComplete(true);
        }
      }, totalDelay);
    });

    // Cycle through activities
    const activityInterval = setInterval(() => {
      setCurrentActivity((prev) => (prev + 1) % activities.length);
    }, 2000);

    return () => clearInterval(activityInterval);
  }, []);

  const handleContinue = () => {
    if (selectedSources.includes("upload")) {
      router.push("/dashboard/docs/upload");
      return;
    }

    router.push("/dashboard/brain");
  };

  const progressSteps = steps.map((step) => {
    if (step.id !== 1) return step;

    if (selectedSources.includes("demo")) {
      return { ...step, label: "Loaded demo workspace" };
    }
    if (selectedSources.includes("upload")) {
      return { ...step, label: "Prepared document upload" };
    }
    if (selectedSources.length > 0) {
      return { ...step, label: "Prepared source connections" };
    }

    return step;
  });

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="h-2 w-16 rounded-full bg-primary" />
          <div className="h-2 w-16 rounded-full bg-primary" />
          <div className="h-2 w-16 rounded-full bg-primary" />
          <div className="h-2 w-16 rounded-full bg-primary" />
        </div>

        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="flex items-center justify-center gap-2 mb-4"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary">
              <Brain className="h-8 w-8 text-primary-foreground" />
            </div>
          </motion.div>
          <h1 className="text-2xl font-bold text-foreground">
            Building your company brain...
          </h1>
          <p className="text-muted-foreground mt-1">
            This usually takes less than a minute
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Progress Steps */}
          <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
            <h2 className="font-semibold text-foreground mb-4">Progress</h2>
            <div className="space-y-3">
              {progressSteps.map((step) => {
                const isCompleted = completedSteps.includes(step.id);
                const isActive =
                  !isCompleted &&
                  (completedSteps.length === 0
                    ? step.id === 1
                    : step.id === Math.max(...completedSteps) + 1);

                return (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0.5 }}
                    animate={{ opacity: isCompleted || isActive ? 1 : 0.5 }}
                    className="flex items-center gap-3"
                  >
                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
                        isCompleted
                          ? "bg-success text-success-foreground"
                          : isActive
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : isActive ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <span className="text-xs">{step.id}</span>
                      )}
                    </div>
                    <span
                      className={`text-sm ${
                        isCompleted
                          ? "text-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {step.label}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Live Activity */}
          <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
            <h2 className="font-semibold text-foreground mb-4">
              Live Activity
            </h2>
            <div className="relative h-48 overflow-hidden">
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={currentActivity}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="flex items-center gap-3"
                >
                  <Sparkles className="h-5 w-5 text-primary animate-pulse" />
                  <span className="text-muted-foreground">
                    {activities[currentActivity]}
                  </span>
                </motion.div>
              </AnimatePresence>

              {/* Background decoration */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
                  className="w-32 h-32 rounded-full border border-dashed border-border opacity-20"
                />
              </div>
            </div>

            {/* Stats preview */}
            {isComplete && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-3 gap-4 pt-4 border-t border-border"
              >
                <div className="text-center">
                  <p className="text-2xl font-bold text-foreground">12</p>
                  <p className="text-xs text-muted-foreground">Docs</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-foreground">18</p>
                  <p className="text-xs text-muted-foreground">Customers</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-foreground">6</p>
                  <p className="text-xs text-muted-foreground">Topics</p>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* CTA */}
        <AnimatePresence>
          {isComplete && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 text-center"
            >
              <Button size="lg" onClick={handleContinue} className="px-8">
                {selectedSources.includes("upload")
                  ? "Upload first document"
                  : "Ask your first question"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
