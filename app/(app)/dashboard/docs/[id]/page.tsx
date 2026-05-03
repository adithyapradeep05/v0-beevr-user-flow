import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  FileText,
  RefreshCw,
  Share2,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <Button variant="ghost" asChild className="mb-4">
          <Link href="/dashboard/docs">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to docs
          </Link>
        </Button>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <Badge variant="outline" className="mb-3">Document</Badge>
            <h1 className="text-2xl font-bold text-foreground">Workspace Document</h1>
            <p className="mt-1 text-sm text-muted-foreground">Document ID: {id}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button>
              <Bot className="mr-2 h-4 w-4" />
              Ask about this doc
            </Button>
            <Button variant="outline">
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>
            <Button variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Re-index
            </Button>
          </div>
        </div>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <InfoCard label="Type" value="PDF / DOC / CSV" icon={FileText} />
        <InfoCard label="Visibility" value="Workspace" icon={ShieldCheck} />
        <InfoCard label="Status" value="Ready" icon={RefreshCw} />
        <InfoCard label="Tags" value="support, internal" icon={Tag} />
      </div>

      <Tabs defaultValue="summary">
        <TabsList className="mb-4 flex w-full justify-start overflow-x-auto">
          <TabsTrigger value="summary">Summary</TabsTrigger>
          <TabsTrigger value="original">Original</TabsTrigger>
          <TabsTrigger value="chunks">Chunks</TabsTrigger>
          <TabsTrigger value="entities">Entities</TabsTrigger>
          <TabsTrigger value="agents">Agents using this</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>
        <TabsContent value="summary">
          <DetailPanel
            title="Auto-summary"
            body="Beevr will show a source-backed summary here after indexing. The document APIs are wired to fetch real metadata when Supabase is configured."
          />
        </TabsContent>
        <TabsContent value="original">
          <DetailPanel title="Original file" body="Original file preview and download permissions appear here." />
        </TabsContent>
        <TabsContent value="chunks">
          <DetailPanel title="Indexed chunks" body="Chunk text, embeddings status, and retrieval metadata appear here." />
        </TabsContent>
        <TabsContent value="entities">
          <DetailPanel title="Extracted entities" body="Customers, products, policies, dates, and other extracted entities appear here." />
        </TabsContent>
        <TabsContent value="agents">
          <DetailPanel title="Agents using this document" body="Agents and tools with permission to retrieve this document appear here." />
        </TabsContent>
        <TabsContent value="activity">
          <DetailPanel title="Document activity" body="Uploads, permission changes, shares, re-indexing, and query usage appear here." />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function InfoCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <Icon className="mb-3 h-5 w-5 text-primary" />
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="font-medium text-foreground">{value}</p>
    </div>
  );
}

function DetailPanel({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h2 className="mb-2 font-semibold text-foreground">{title}</h2>
      <p className="text-sm text-muted-foreground">{body}</p>
    </div>
  );
}
