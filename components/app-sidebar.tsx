"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Brain,
  Home,
  MessageSquare,
  Users,
  FileText,
  FolderOpen,
  Database,
  Bot,
  CheckSquare,
  Activity,
  FileSearch,
  Settings,
  UserPlus,
  HelpCircle,
  Search,
  Plus,
  Bell,
  ChevronDown,
  Menu,
  Upload,
  Link2,
  LogOut,
  KeyRound,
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

interface UserProfile {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
}

const navigation = [
  { name: "Home", href: "/dashboard", icon: Home },
  { name: "Brain", href: "/dashboard/brain", icon: Brain },
  { name: "Team Spaces", href: "/dashboard/teams", icon: Users },
  { name: "Docs", href: "/dashboard/docs", icon: FileText },
  { name: "Collections", href: "/dashboard/collections", icon: FolderOpen },
  { name: "Sources", href: "/dashboard/sources", icon: Database },
  { name: "Agents", href: "/dashboard/agents", icon: Bot },
  { name: "Approvals", href: "/dashboard/approvals", icon: CheckSquare },
  { name: "Activity", href: "/dashboard/activity", icon: Activity },
  { name: "Audit Logs", href: "/dashboard/audit", icon: FileSearch },
  {
    name: "Access Keys",
    href: "/dashboard/settings",
    icon: KeyRound,
    activeHref: "/dashboard/access-keys",
  },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export function AppSidebar({
  children,
  user,
}: {
  children: React.ReactNode;
  user: UserProfile;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const navigateTo = (href: string) => {
    setSidebarOpen(false);
    router.push(href);
  };

  const getInitials = () => {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.email) {
      return user.email.substring(0, 2).toUpperCase();
    }
    return "U";
  };

  const getDisplayName = () => {
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    return user.email;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-sidebar-border transform transition-transform duration-200 lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo & Workspace */}
          <div className="p-4 border-b border-sidebar-border">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-sidebar-accent transition-colors">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                    <Brain className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-semibold text-sidebar-foreground">
                      Acme Inc
                    </p>
                    <p className="text-xs text-muted-foreground">Workspace</p>
                  </div>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuItem
                  onSelect={() => navigateTo("/dashboard/settings")}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Workspace settings
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => navigateTo("/dashboard/invite")}
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Invite teammates
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => navigateTo("/onboarding/workspace")}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create workspace
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-3 space-y-1">
            {navigation.map((item) => {
              const activeHref = item.activeHref ?? item.href;
              const isActive =
                pathname === activeHref ||
                (activeHref !== "/dashboard" &&
                  pathname.startsWith(activeHref));
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Bottom */}
          <div className="p-3 border-t border-sidebar-border space-y-1">
            <Link
              href="/dashboard/invite"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-colors"
            >
              <UserPlus className="h-4 w-4" />
              Invite teammates
            </Link>
            <Link
              href="/dashboard/settings"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-colors"
            >
              <HelpCircle className="h-4 w-4" />
              Help
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground transition-colors">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                      {getInitials()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="flex-1 text-left truncate">
                    {getDisplayName()}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuItem
                  onSelect={() => navigateTo("/dashboard/settings")}
                >
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => navigateTo("/dashboard/settings")}
                >
                  Preferences
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={handleSignOut}
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border">
          <div className="flex items-center gap-4 px-4 h-14">
            {/* Mobile menu button */}
            <button
              className="lg:hidden p-2 -ml-2"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Search */}
            <div className="flex-1 max-w-xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search docs, agents, sources, people..."
                  className="pl-9 h-9 bg-muted/50"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-1" />
                    New
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem
                    onSelect={() => navigateTo("/dashboard/docs/upload")}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload doc
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => navigateTo("/dashboard/teams")}
                  >
                    <Users className="h-4 w-4 mr-2" />
                    Create team space
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => navigateTo("/dashboard/agents/new")}
                  >
                    <Bot className="h-4 w-4 mr-2" />
                    Create agent
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => navigateTo("/dashboard/sources")}
                  >
                    <Link2 className="h-4 w-4 mr-2" />
                    Connect source
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-4 w-4" />
                <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive" />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Avatar className="h-7 w-7">
                      <AvatarFallback className="text-xs">
                        {getInitials()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onSelect={() => navigateTo("/dashboard/settings")}
                  >
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => navigateTo("/dashboard/settings")}
                  >
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive"
                    onClick={handleSignOut}
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main>{children}</main>
      </div>
    </div>
  );
}
