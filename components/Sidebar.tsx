"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Brain,
  FileText,
  Bot,
  Activity,
  Settings,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { name: "Brain", href: "/dashboard/brain", icon: Brain },
  { name: "Docs", href: "/dashboard/docs", icon: FileText },
  { name: "Agents", href: "/dashboard/agents", icon: Bot },
  { name: "Activity", href: "/dashboard/activity", icon: Activity },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

const scopeOptions = [
  { label: "All Docs", value: "all" },
  { label: "Sales", value: "sales" },
  { label: "Support", value: "support" },
  { label: "Marketing", value: "marketing" },
];

interface SidebarProps {
  currentScope?: string;
  onScopeChange?: (scope: string) => void;
}

export function Sidebar({ currentScope = "all", onScopeChange }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-64 min-h-screen bg-[#0a0a0a] border-r border-[#262626] flex flex-col">
      {/* Logo & Workspace */}
      <div className="p-4 border-b border-[#262626]">
        <div className="flex items-center gap-3 p-2 rounded-lg">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500">
            <Brain className="h-5 w-5 text-black" />
          </div>
          <div className="flex-1 text-left">
            <p className="text-sm font-semibold text-white">
              Bookshop Santa Cruz
            </p>
            <p className="text-xs text-zinc-400">Workspace</p>
          </div>
          <ChevronDown className="h-4 w-4 text-zinc-400" />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                isActive
                  ? "bg-amber-500/10 text-amber-500 font-medium"
                  : "text-zinc-400 hover:bg-[#141414] hover:text-white"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Scope Selector Pills */}
      <div className="p-4 border-t border-[#262626]">
        <p className="text-xs text-zinc-500 mb-3 px-3">Scope</p>
        <div className="flex flex-wrap gap-2 px-3">
          {scopeOptions.map((scope) => (
            <button
              key={scope.value}
              onClick={() => onScopeChange?.(scope.value)}
              className={cn(
                "px-3 py-1.5 text-xs rounded-full transition-colors",
                currentScope === scope.value
                  ? "bg-amber-500 text-black font-medium"
                  : "bg-[#1a1a1a] text-zinc-400 hover:text-white border border-[#262626]"
              )}
            >
              {scope.label}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
