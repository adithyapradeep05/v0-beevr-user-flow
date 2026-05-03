"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Users,
  Plus,
  FileText,
  Database,
  Bot,
  CheckSquare,
  Clock,
  MoreHorizontal,
  Settings,
  UserPlus,
  Trash2,
  Briefcase,
  Headphones,
  Package,
  Code,
  Crown,
  Building,
  FolderKanban,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const teamSpaces = [
  {
    id: "sales",
    name: "Sales",
    description: "Sales playbooks, leads, and deal tracking",
    icon: Briefcase,
    color: "bg-blue-500",
    members: 8,
    docs: 42,
    sources: 3,
    agents: 4,
    approvals: 2,
    lastActivity: "2 hours ago",
  },
  {
    id: "support",
    name: "Support",
    description: "Customer support docs, tickets, and policies",
    icon: Headphones,
    color: "bg-green-500",
    members: 12,
    docs: 67,
    sources: 4,
    agents: 6,
    approvals: 5,
    lastActivity: "30 minutes ago",
  },
  {
    id: "product",
    name: "Product",
    description: "Roadmaps, specs, and feature requests",
    icon: Package,
    color: "bg-purple-500",
    members: 6,
    docs: 28,
    sources: 2,
    agents: 2,
    approvals: 0,
    lastActivity: "1 day ago",
  },
  {
    id: "engineering",
    name: "Engineering",
    description: "Technical docs, APIs, and architecture",
    icon: Code,
    color: "bg-orange-500",
    members: 15,
    docs: 89,
    sources: 5,
    agents: 3,
    approvals: 1,
    lastActivity: "4 hours ago",
  },
  {
    id: "founders",
    name: "Founders",
    description: "Strategy, investor updates, and leadership",
    icon: Crown,
    color: "bg-amber-500",
    members: 3,
    docs: 18,
    sources: 2,
    agents: 1,
    approvals: 0,
    lastActivity: "3 days ago",
  },
  {
    id: "acme",
    name: "Client: Acme",
    description: "All docs and communications for Acme Inc",
    icon: Building,
    color: "bg-teal-500",
    members: 4,
    docs: 15,
    sources: 2,
    agents: 2,
    approvals: 1,
    lastActivity: "5 hours ago",
  },
  {
    id: "launch",
    name: "Project: Launch",
    description: "Q2 product launch planning and assets",
    icon: FolderKanban,
    color: "bg-pink-500",
    members: 7,
    docs: 23,
    sources: 1,
    agents: 1,
    approvals: 0,
    lastActivity: "12 hours ago",
  },
];

export default function TeamsPage() {
  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Team Spaces</h1>
          <p className="text-muted-foreground">
            Organize knowledge by team, project, or client
          </p>
        </div>
        <Link href="/dashboard/teams/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create team space
          </Button>
        </Link>
      </div>

      {/* Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teamSpaces.map((team) => (
          <Link key={team.id} href={`/dashboard/teams/${team.id}`}>
            <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl ${team.color} text-white`}
                    >
                      <team.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                        {team.name}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {team.description}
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
                        <Settings className="h-4 w-4 mr-2" />
                        Settings
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <UserPlus className="h-4 w-4 mr-2" />
                        Invite members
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
                <div className="grid grid-cols-5 gap-2 mb-4">
                  <div className="text-center">
                    <p className="text-lg font-semibold text-foreground">
                      {team.members}
                    </p>
                    <p className="text-xs text-muted-foreground">Members</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-semibold text-foreground">
                      {team.docs}
                    </p>
                    <p className="text-xs text-muted-foreground">Docs</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-semibold text-foreground">
                      {team.sources}
                    </p>
                    <p className="text-xs text-muted-foreground">Sources</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-semibold text-foreground">
                      {team.agents}
                    </p>
                    <p className="text-xs text-muted-foreground">Agents</p>
                  </div>
                  <div className="text-center">
                    <p
                      className={`text-lg font-semibold ${
                        team.approvals > 0
                          ? "text-warning"
                          : "text-foreground"
                      }`}
                    >
                      {team.approvals}
                    </p>
                    <p className="text-xs text-muted-foreground">Pending</p>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div className="flex -space-x-2">
                    {[...Array(Math.min(team.members, 4))].map((_, i) => (
                      <Avatar key={i} className="h-7 w-7 border-2 border-card">
                        <AvatarFallback className="text-xs bg-muted">
                          {String.fromCharCode(65 + i)}
                        </AvatarFallback>
                      </Avatar>
                    ))}
                    {team.members > 4 && (
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted border-2 border-card text-xs text-muted-foreground">
                        +{team.members - 4}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {team.lastActivity}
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
