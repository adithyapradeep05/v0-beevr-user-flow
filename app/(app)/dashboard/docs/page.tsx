"use client";

import { useState } from "react";
import {
  Upload,
  CloudUpload,
  FileText,
  FileSpreadsheet,
  FileCode,
  File,
  MoreHorizontal,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sidebar } from "@/components/Sidebar";

type DocStatus = "indexed" | "processing" | "failed";
type FileType = "pdf" | "docx" | "txt" | "md" | "notion" | "gmail";

interface Document {
  id: string;
  title: string;
  type: FileType;
  team: string;
  status: DocStatus;
  tags: string[];
}

const documents: Document[] = [
  {
    id: "1",
    title: "Customer Support FAQ 2024",
    type: "pdf",
    team: "Support",
    status: "indexed",
    tags: ["customer", "faq"],
  },
  {
    id: "2",
    title: "Product Launch Plan Q2",
    type: "notion",
    team: "Marketing",
    status: "indexed",
    tags: ["product", "launch"],
  },
  {
    id: "3",
    title: "Onboarding Guide",
    type: "docx",
    team: "HR",
    status: "processing",
    tags: ["onboarding"],
  },
  {
    id: "4",
    title: "Sales Playbook",
    type: "pdf",
    team: "Sales",
    status: "indexed",
    tags: ["sales", "playbook"],
  },
  {
    id: "5",
    title: "API Documentation",
    type: "md",
    team: "Engineering",
    status: "indexed",
    tags: ["api", "tech"],
  },
  {
    id: "6",
    title: "Q4 Financial Summary",
    type: "txt",
    team: "Finance",
    status: "failed",
    tags: ["finance"],
  },
];

const fileTypeIcons: Record<FileType, React.ReactNode> = {
  pdf: <FileText className="h-5 w-5 text-red-500" />,
  docx: <FileText className="h-5 w-5 text-blue-500" />,
  txt: <File className="h-5 w-5 text-zinc-400" />,
  md: <FileCode className="h-5 w-5 text-purple-500" />,
  notion: <FileText className="h-5 w-5 text-orange-500" />,
  gmail: <FileText className="h-5 w-5 text-blue-400" />,
};

const fileTypeLabels: Record<FileType, string> = {
  pdf: "PDF",
  docx: "DOCX",
  txt: "TXT",
  md: "MD",
  notion: "Notion",
  gmail: "Gmail",
};

const statusConfig: Record<
  DocStatus,
  { label: string; className: string; icon: React.ReactNode }
> = {
  indexed: {
    label: "Indexed",
    className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/30",
    icon: <CheckCircle2 className="h-3 w-3 mr-1" />,
  },
  processing: {
    label: "Processing",
    className: "bg-amber-500/10 text-amber-500 border-amber-500/30",
    icon: <Loader2 className="h-3 w-3 mr-1 animate-spin" />,
  },
  failed: {
    label: "Failed",
    className: "bg-red-500/10 text-red-500 border-red-500/30",
    icon: <AlertCircle className="h-3 w-3 mr-1" />,
  },
};

const indexingSteps = ["Uploaded", "Extracting", "Chunking", "Embedding", "Ready"];

function IndexingProgress({ currentStep }: { currentStep: number }) {
  return (
    <div className="space-y-3 p-4 bg-[#141414] rounded-lg border border-[#262626]">
      <div className="flex items-center justify-between text-xs text-zinc-400">
        <span>Indexing progress</span>
        <span>{Math.round(((currentStep + 1) / indexingSteps.length) * 100)}%</span>
      </div>
      <Progress
        value={((currentStep + 1) / indexingSteps.length) * 100}
        className="h-1.5"
      />
      <div className="flex items-center justify-between">
        {indexingSteps.map((step, i) => (
          <div
            key={step}
            className={`text-xs ${
              i <= currentStep ? "text-amber-500" : "text-zinc-600"
            }`}
          >
            {step}
          </div>
        ))}
      </div>
    </div>
  );
}

function DocumentCard({ doc }: { doc: Document }) {
  const status = statusConfig[doc.status];

  return (
    <div className="bg-[#1a1a1a] rounded-lg border border-[#262626] p-4 space-y-3 hover:border-[#393939] transition-colors">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          {fileTypeIcons[doc.type]}
          <div>
            <h3 className="text-sm font-medium text-white">{doc.title}</h3>
            <p className="text-xs text-zinc-500">
              {fileTypeLabels[doc.type]} · {doc.team}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <MoreHorizontal className="h-4 w-4 text-zinc-500" />
        </Button>
      </div>

      {/* Status Badge */}
      <Badge
        variant="outline"
        className={`${status.className} text-xs w-fit`}
      >
        {status.icon}
        {status.label}
      </Badge>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5">
        {doc.tags.map((tag) => (
          <span
            key={tag}
            className="px-2 py-0.5 text-xs rounded-full bg-[#262626] text-zinc-400"
          >
            #{tag}
          </span>
        ))}
      </div>

      {/* Ask button */}
      <Button variant="outline" size="sm" className="w-full mt-2">
        <MessageSquare className="h-3 w-3 mr-2" />
        Ask about this
      </Button>
    </div>
  );
}

export default function DocsPage() {
  const [scope, setScope] = useState("all");

  return (
    <div className="flex min-h-screen bg-[#0a0a0a]">
      <Sidebar currentScope={scope} onScopeChange={setScope} />

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Top bar */}
        <header className="flex items-center justify-between px-6 py-4 border-b border-[#262626]">
          <h1 className="text-xl font-semibold text-white">Documents</h1>
          <Button className="bg-amber-500 hover:bg-amber-600 text-black">
            <Upload className="h-4 w-4 mr-2" />
            Upload
          </Button>
        </header>

        <div className="flex-1 p-6 space-y-6 overflow-y-auto">
          {/* Upload zone */}
          <div className="border-2 border-dashed border-[#262626] rounded-xl p-8 text-center hover:border-amber-500/50 transition-colors cursor-pointer">
            <CloudUpload className="h-12 w-12 text-zinc-500 mx-auto mb-4" />
            <p className="text-sm text-zinc-400 mb-2">
              Drop files here or click to upload
            </p>
            <p className="text-xs text-zinc-600">
              Supports: PDF, DOCX, TXT, MD, Notion, Gmail
            </p>
          </div>

          {/* Indexing progress for current document */}
          <IndexingProgress currentStep={2} />

          {/* Document grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {documents.map((doc) => (
              <DocumentCard key={doc.id} doc={doc} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
