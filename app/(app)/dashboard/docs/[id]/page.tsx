"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, FileText, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type DocRecord = {
  id: string;
  title?: string;
  name?: string;
  content?: string;
  file_type?: string;
  type?: string;
  status?: string;
  metadata?: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
};

export default function DashboardDocDetailPage() {
  const params = useParams<{ id: string }>();
  const [doc, setDoc] = useState<DocRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDoc() {
      try {
        const response = await fetch(`/api/docs/${params.id}`);
        if (!response.ok) {
          const body = await response.json();
          throw new Error(body.error || "Failed to load document");
        }
        setDoc(await response.json());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load document");
      } finally {
        setLoading(false);
      }
    }

    if (params.id) {
      loadDoc();
    }
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !doc) {
    return (
      <div className="p-6">
        <Link href="/dashboard/docs" className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground">
          <ArrowLeft className="h-4 w-4" />
          Back to docs
        </Link>
        <Card>
          <CardContent className="p-6 text-sm text-destructive">{error || "Document not found"}</CardContent>
        </Card>
      </div>
    );
  }

  const title = doc.title || doc.name || "Untitled document";
  const fileType = doc.file_type || doc.type || "document";

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <Link href="/dashboard/docs" className="inline-flex items-center gap-2 text-sm text-muted-foreground">
        <ArrowLeft className="h-4 w-4" />
        Back to docs
      </Link>

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">{title}</h1>
            <p className="text-sm text-muted-foreground">{fileType}</p>
          </div>
        </div>
        {doc.status && <Badge variant="outline">{doc.status}</Badge>}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Content</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
            {doc.content || "No extracted content is available for this document yet."}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
