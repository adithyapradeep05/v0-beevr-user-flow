"use client";

import Link from "next/link";
import {
  FolderOpen,
  Plus,
  FileText,
  Bot,
  Clock,
  MoreHorizontal,
  Settings,
  Trash2,
  MessageSquare,
  Users,
  Globe,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const collections = [
  {
    id: "sales-playbook",
    name: "Sales Playbook",
    description: "All sales training materials and strategies",
    items: 24,
    team: "Sales",
    visibility: "team",
    agents: 3,
    lastUpdated: "2 hours ago",
    color: "bg-blue-500",
  },
  {
    id: "support-kb",
    name: "Support Knowledge Base",
    description: "All docs and sources support agents can use",
    items: 67,
    team: "Support",
    visibility: "org",
    agents: 5,
    lastUpdated: "30 minutes ago",
    color: "bg-green-500",
  },
  {
    id: "pricing",
    name: "Pricing and Packaging",
    description: "Current pricing, plans, and packaging docs",
    items: 12,
    team: "Sales",
    visibility: "org",
    agents: 2,
    lastUpdated: "1 day ago",
    color: "bg-purple-500",
  },
  {
    id: "product-feedback",
    name: "Product Feedback",
    description: "Customer feedback, feature requests, and bugs",
    items: 89,
    team: "Product",
    visibility: "team",
    agents: 1,
    lastUpdated: "4 hours ago",
    color: "bg-orange-500",
  },
  {
    id: "investor-updates",
    name: "Investor Updates",
    description: "Monthly investor reports and updates",
    items: 8,
    team: "Founders",
    visibility: "private",
    agents: 0,
    lastUpdated: "1 week ago",
    color: "bg-amber-500",
  },
  {
    id: "acme-client",
    name: "Client: Acme",
    description: "All documentation for Acme Inc",
    items: 31,
    team: "Sales",
    visibility: "team",
    agents: 2,
    lastUpdated: "6 hours ago",
    color: "bg-teal-500",
  },
  {
    id: "legal",
    name: "Legal Docs",
    description: "Contracts, terms, and compliance documents",
    items: 15,
    team: "Operations",
    visibility: "private",
    agents: 0,
    lastUpdated: "3 days ago",
    color: "bg-red-500",
  },
];

const getVisibilityIcon = (visibility: string) => {
  switch (visibility) {
    case "private":
      return <Lock className="h-3 w-3" />;
    case "team":
      return <Users className="h-3 w-3" />;
    case "org":
      return <Globe className="h-3 w-3" />;
    default:
      return null;
  }
};

export default function CollectionsPage() {
  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Collections</h1>
          <p className="text-muted-foreground">
            Group docs and sources into reusable knowledge sets
          </p>
        </div>
        <Link href="/dashboard/collections/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create collection
          </Button>
        </Link>
      </div>

      {/* Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {collections.map((collection) => (
          <Link
            key={collection.id}
            href={`/dashboard/collections/${collection.id}`}
          >
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${collection.color} text-white`}
                    >
                      <FolderOpen className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                        {collection.name}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {collection.description}
                      </p>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => e.preventDefault()}
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <MessageSquare className="h-4 w-4 mr-2" />
                        Ask this collection
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Bot className="h-4 w-4 mr-2" />
                        Create agent
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Settings className="h-4 w-4 mr-2" />
                        Settings
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <FileText className="h-4 w-4" />
                    <span>{collection.items} items</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Bot className="h-4 w-4" />
                    <span>{collection.agents} agents</span>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      {collection.team}
                    </Badge>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      {getVisibilityIcon(collection.visibility)}
                      <span className="capitalize">{collection.visibility}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {collection.lastUpdated}
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
