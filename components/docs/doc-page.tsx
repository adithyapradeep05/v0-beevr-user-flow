"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DocPageProps {
  children: React.ReactNode;
  title: string;
  description: string;
  previousHref?: string;
  previousLabel?: string;
  nextHref?: string;
  nextLabel?: string;
  className?: string;
}

export function DocPage({
  children,
  title,
  description,
  previousHref,
  previousLabel,
  nextHref,
  nextLabel,
  className,
}: DocPageProps) {
  return (
    <div className={cn("max-w-4xl mx-auto px-4 py-12", className)}>
      <div className="mb-8">
        <Link
          href="/docs"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Docs
        </Link>
        <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">
          {title}
        </h1>
        <p className="text-lg text-muted-foreground">{description}</p>
      </div>

      <div className="prose prose-neutral dark:prose-invert max-w-none">
        {children}
      </div>

      {(previousHref || nextHref) && (
        <div className="flex items-center justify-between mt-12 pt-8 border-t border-border">
          {previousHref ? (
            <Link href={previousHref}>
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                {previousLabel || "Previous"}
              </Button>
            </Link>
          ) : (
            <div />
          )}
          {nextHref && (
            <Link href={nextHref}>
              <Button variant="outline">
                {nextLabel || "Next"}
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
