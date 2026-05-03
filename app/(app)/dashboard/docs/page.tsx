"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FileText,
  Upload,
  FolderOpen,
  Link2,
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Share2,
  Trash2,
  RefreshCw,
  MessageSquare,
  ChevronDown,
  Check,
  File,
  FileSpreadsheet,
  FileCode,
  Clock,
  User,
  Users,
  Globe,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const documents = [
  {
    id: "1",
    name: "Sales Playbook v2",
    type: "pdf",
    team: "Sales",
    owner: "Animesh",
    tags: ["sales", "onboarding"],
    visibility: "team",
    status: "indexed",
    lastIndexed: "2 hours ago",
  },
  {
    id: "2",
    name: "Support FAQ",
    type: "doc",
    team: "Support",
    owner: "Sarah",
    tags: ["support", "faq"],
    visibility: "org",
    status: "indexed",
    lastIndexed: "1 day ago",
  },
  {
    id: "3",
    name: "Pricing Sheet Q2",
    type: "xlsx",
    team: "Sales",
    owner: "John",
    tags: ["pricing", "sales"],
    visibility: "private",
    status: "indexed",
    lastIndexed: "3 days ago",
  },
  {
    id: "4",
    name: "Product Roadmap",
    type: "doc",
    team: "Product",
    owner: "Mike",
    tags: ["product", "roadmap"],
    visibility: "org",
    status: "indexing",
    lastIndexed: "Just now",
  },
  {
    id: "5",
    name: "Onboarding Guide",
    type: "pdf",
    team: "Support",
    owner: "Sarah",
    tags: ["onboarding", "support"],
    visibility: "org",
    status: "indexed",
    lastIndexed: "5 days ago",
  },
  {
    id: "6",
    name: "API Documentation",
    type: "md",
    team: "Engineering",
    owner: "Dev",
    tags: ["api", "technical"],
    visibility: "team",
    status: "indexed",
    lastIndexed: "1 week ago",
  },
];

const getFileIcon = (type: string) => {
  switch (type) {
    case "pdf":
      return <FileText className="h-5 w-5 text-red-500" />;
    case "doc":
      return <FileText className="h-5 w-5 text-blue-500" />;
    case "xlsx":
      return <FileSpreadsheet className="h-5 w-5 text-green-500" />;
    case "md":
      return <FileCode className="h-5 w-5 text-purple-500" />;
    default:
      return <File className="h-5 w-5 text-muted-foreground" />;
  }
};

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

export default function DocsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [teamFilter, setTeamFilter] = useState("all");
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);

  const filteredDocs = documents.filter((doc) => {
    const matchesSearch = doc.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesTeam = teamFilter === "all" || doc.team === teamFilter;
    return matchesSearch && matchesTeam;
  });

  const toggleSelect = (id: string) => {
    setSelectedDocs((prev) =>
      prev.includes(id) ? prev.filter((d) => d !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedDocs.length === filteredDocs.length) {
      setSelectedDocs([]);
    } else {
      setSelectedDocs(filteredDocs.map((d) => d.id));
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Docs</h1>
          <p className="text-muted-foreground">
            Browse, upload, and manage your documents
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <FolderOpen className="h-4 w-4 mr-2" />
            Create collection
          </Button>
          <Button variant="outline">
            <Link2 className="h-4 w-4 mr-2" />
            Connect source
          </Button>
          <Link href="/dashboard/docs/upload">
            <Button>
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents..."
            className="pl-9"
          />
        </div>
        <Select value={teamFilter} onValueChange={setTeamFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="All teams" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All teams</SelectItem>
            <SelectItem value="Sales">Sales</SelectItem>
            <SelectItem value="Support">Support</SelectItem>
            <SelectItem value="Product">Product</SelectItem>
            <SelectItem value="Engineering">Engineering</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline">
          <Filter className="h-4 w-4 mr-2" />
          More filters
        </Button>
      </div>

      {/* Bulk actions */}
      {selectedDocs.length > 0 && (
        <div className="flex items-center gap-3 p-3 mb-4 rounded-lg bg-muted">
          <span className="text-sm font-medium">
            {selectedDocs.length} selected
          </span>
          <Button size="sm" variant="outline">
            <Share2 className="h-3 w-3 mr-1" />
            Share
          </Button>
          <Button size="sm" variant="outline">
            <FolderOpen className="h-3 w-3 mr-1" />
            Move
          </Button>
          <Button size="sm" variant="outline" className="text-destructive">
            <Trash2 className="h-3 w-3 mr-1" />
            Delete
          </Button>
        </div>
      )}

      {/* Table */}
      <div className="rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/50 border-b border-border">
                <th className="px-4 py-3 text-left">
                  <button
                    onClick={toggleSelectAll}
                    className={`h-4 w-4 rounded border flex items-center justify-center transition-colors ${
                      selectedDocs.length === filteredDocs.length &&
                      filteredDocs.length > 0
                        ? "bg-primary border-primary text-primary-foreground"
                        : "border-border hover:border-primary"
                    }`}
                  >
                    {selectedDocs.length === filteredDocs.length &&
                      filteredDocs.length > 0 && (
                        <Check className="h-3 w-3" />
                      )}
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground hidden md:table-cell">
                  Team
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground hidden lg:table-cell">
                  Owner
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground hidden sm:table-cell">
                  Tags
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground hidden xl:table-cell">
                  Visibility
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground hidden xl:table-cell">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground hidden lg:table-cell">
                  Last Indexed
                </th>
                <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredDocs.map((doc) => (
                <tr
                  key={doc.id}
                  className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleSelect(doc.id)}
                      className={`h-4 w-4 rounded border flex items-center justify-center transition-colors ${
                        selectedDocs.includes(doc.id)
                          ? "bg-primary border-primary text-primary-foreground"
                          : "border-border hover:border-primary"
                      }`}
                    >
                      {selectedDocs.includes(doc.id) && (
                        <Check className="h-3 w-3" />
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/dashboard/docs/${doc.id}`}
                      className="flex items-center gap-3 hover:text-primary transition-colors"
                    >
                      {getFileIcon(doc.type)}
                      <span className="font-medium">{doc.name}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground hidden md:table-cell">
                    {doc.team}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground hidden lg:table-cell">
                    {doc.owner}
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <div className="flex gap-1">
                      {doc.tags.slice(0, 2).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden xl:table-cell">
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      {getVisibilityIcon(doc.visibility)}
                      <span className="capitalize">{doc.visibility}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden xl:table-cell">
                    <Badge
                      variant={
                        doc.status === "indexed" ? "secondary" : "outline"
                      }
                      className={
                        doc.status === "indexing"
                          ? "bg-warning/20 text-warning border-warning/50"
                          : ""
                      }
                    >
                      {doc.status === "indexing" && (
                        <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                      )}
                      {doc.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground hidden lg:table-cell">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {doc.lastIndexed}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Ask
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Eye className="h-4 w-4 mr-2" />
                          View
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Share2 className="h-4 w-4 mr-2" />
                          Share
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <FolderOpen className="h-4 w-4 mr-2" />
                          Move
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <RefreshCw className="h-4 w-4 mr-2" />
                          Re-index
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
