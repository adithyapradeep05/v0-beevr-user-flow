"use client";

import { cn } from "@/lib/utils";
import { CodeBlock } from "./code-block";

interface CalloutProps {
  type?: "info" | "warning" | "tip" | "danger";
  title?: string;
  children: React.ReactNode;
  className?: string;
}

const calloutStyles = {
  info: "border-blue-500/50 bg-blue-500/10",
  warning: "border-yellow-500/50 bg-yellow-500/10",
  tip: "border-green-500/50 bg-green-500/10",
  danger: "border-red-500/50 bg-red-500/10",
};

const calloutTitles = {
  info: "Info",
  warning: "Warning",
  tip: "Tip",
  danger: "Danger",
};

export function Callout({
  type = "info",
  title,
  children,
  className,
}: CalloutProps) {
  return (
    <div
      className={cn(
        "border-l-4 rounded-r-lg p-4 my-6",
        calloutStyles[type],
        className
      )}
    >
      <div className="font-medium text-sm mb-1">
        {title || calloutTitles[type]}
      </div>
      <div className="text-sm text-muted-foreground">{children}</div>
    </div>
  );
}

interface StepProps {
  number: number;
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function Step({ number, title, children, className }: StepProps) {
  return (
    <div className={cn("flex gap-4 mb-8", className)}>
      <div className="flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold text-sm">
        {number}
      </div>
      <div className="flex-1 pt-1">
        <h3 className="text-lg font-semibold text-foreground mb-3">{title}</h3>
        <div className="text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}

interface CodeGroupProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function CodeGroup({ title, children, className }: CodeGroupProps) {
  return (
    <div className={cn("my-6", className)}>
      {title && (
        <div className="text-sm font-medium text-muted-foreground mb-2">
          {title}
        </div>
      )}
      {children}
    </div>
  );
}

interface InlineCodeProps {
  children: React.ReactNode;
  className?: string;
}

export function InlineCode({ children, className }: InlineCodeProps) {
  return (
    <code
      className={cn(
        "bg-muted/50 text-primary text-sm font-mono px-1.5 py-0.5 rounded border border-border/50",
        className
      )}
    >
      {children}
    </code>
  );
}

interface ParamsTableProps {
  params: Array<{
    name: string;
    type: string;
    description: string;
    required?: boolean;
    default?: string;
  }>;
  className?: string;
}

export function ParamsTable({ params, className }: ParamsTableProps) {
  return (
    <div className={cn("border border-border rounded-lg overflow-hidden my-6", className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-muted/50 border-b border-border">
            <th className="px-4 py-3 text-left font-medium">Name</th>
            <th className="px-4 py-3 text-left font-medium">Type</th>
            <th className="px-4 py-3 text-left font-medium">Description</th>
          </tr>
        </thead>
        <tbody>
          {params.map((param) => (
            <tr key={param.name} className="border-b border-border last:border-0">
              <td className="px-4 py-3">
                <code className="text-primary font-mono">{param.name}</code>
                {param.required && (
                  <span className="text-destructive ml-1">*</span>
                )}
              </td>
              <td className="px-4 py-3 text-muted-foreground font-mono">
                {param.type}
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {param.description}
                {param.default && (
                  <span className="text-muted-foreground/70 ml-1">
                    Default: {param.default}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Re-export CodeBlock for convenience
export { CodeBlock };
