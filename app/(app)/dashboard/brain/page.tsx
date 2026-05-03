"use client";

import { useState, useRef, useEffect } from "react";
import {
  Brain,
  Search,
  Paperclip,
  Send,
  ChevronDown,
  FileText,
  File,
  Settings,
  Users,
  Zap,
  Activity,
  Hexagon,
  MoreHorizontal,
  Copy,
  Bookmark,
  Share2,
  Clock,
  TrendingUp,
  Mail,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: { source: string; type: string; title: string }[];
  suggestions?: string[];
}

const initialMessages: Message[] = [
  {
    id: "1",
    role: "user",
    content: "What was our response time to customers last week?",
  },
  {
    id: "2",
    role: "assistant",
    content:
      "Based on your Gmail data, the average response time last week was 4.2 hours, which is a 15% improvement from the previous week (4.9 hours). The fastest response was 12 minutes, while the slowest was 18 hours for a complex billing inquiry.",
    sources: [
      { source: "Gmail", type: "Inbox", title: "Inbox messages" },
      { source: "Gmail", type: "Sent", title: "Sent messages" },
    ],
    suggestions: ["Show me trend by agent", "Compare to previous week"],
  },
];

const navItems = [
  { icon: Brain, label: "Brain", href: "/dashboard/brain", active: true },
  { icon: FileText, label: "Docs", href: "/dashboard/docs" },
  { icon: Zap, label: "Agents", href: "/dashboard/agents" },
  { icon: Activity, label: "Activity", href: "/dashboard/activity" },
  { icon: Settings, label: "Settings", href: "/dashboard/settings" },
];

const scopeOptions = [
  { id: "workspace", label: "Whole Workspace" },
  { id: "support", label: "Support" },
  { id: "sales", label: "Sales team" },
];

export default function BrainChatPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [scope, setScope] = useState("workspace");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    // Simulate AI response
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content:
        "I found relevant information about your question across your connected data sources. Based on the Gmail and Slack data, here is what I found:",
      sources: [
        { source: "Gmail", type: "Thread", title: "Customer thread" },
        { source: "Notion", type: "FAQ", title: "FAQ document" },
        { source: "Drive", type: "Doc", title: "Response guidelines" },
      ],
      suggestions: [
        "Get more details",
        "Create a report",
        "Share with team",
      ],
    };

    setMessages((prev) => [...prev, assistantMessage]);
    setIsLoading(false);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] bg-[#0a0a0a]">
      {/* Left Sidebar */}
      <div className="w-60 border-r border-[#262626] flex flex-col bg-[#141414]">
        {/* Logo & Workspace */}
        <div className="p-4 border-b border-[#262626]">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 bg-[#f59e0b] rounded-lg flex items-center justify-center">
              <Hexagon className="w-5 h-5 text-[#0a0a0a]" />
            </div>
            <span className="font-semibold text-white">Beevr</span>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-between bg-[#1a1a1a] border-[#262626] text-white hover:bg-[#262626]"
              >
                <span className="truncate">Bookshop Santa Cruz</span>
                <ChevronDown className="h-4 w-4 text-zinc-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-[#1a1a1a] border-[#262626]">
              <DropdownMenuItem className="text-zinc-400 hover:text-white focus:text-white">
                Bookshop Santa Cruz
              </DropdownMenuItem>
              <DropdownMenuItem className="text-zinc-400 hover:text-white focus:text-white">
                Personal Workspace
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                    item.active
                      ? "bg-[#f59e0b]/10 text-[#f59e0b]"
                      : "text-zinc-400 hover:text-white hover:bg-[#1a1a1a]"
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Scope Selector */}
        <div className="p-4 border-t border-[#262626]">
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-3">
            Scope
          </p>
          <div className="flex flex-wrap gap-2">
            {scopeOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => setScope(option.id)}
                className={`px-3 py-1.5 text-xs rounded-full transition-colors ${
                  scope === option.id
                    ? "bg-[#f59e0b] text-[#0a0a0a] font-medium"
                    : "bg-[#1a1a1a] text-zinc-400 hover:text-white border border-[#262626]"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <div className="h-14 border-b border-[#262626] flex items-center justify-between px-6 bg-[#141414]">
          <h1 className="text-lg font-semibold text-white flex items-center gap-2">
            <Brain className="w-5 h-5 text-[#f59e0b]" />
            Company Brain
          </h1>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-zinc-400 hover:text-white"
            >
              <Search className="w-4 h-4" />
            </Button>
            <Avatar className="h-8 w-8">
              <AvatarImage src="" />
              <AvatarFallback className="bg-[#f59e0b] text-[#0a0a0a] text-xs">
                U
              </AvatarFallback>
            </Avatar>
          </div>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 p-6">
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((message) => (
              <div key={message.id}>
                {message.role === "user" ? (
                  <div className="flex justify-end">
                    <div className="bg-[#f59e0b] text-[#0a0a0a] rounded-2xl rounded-br-md px-4 py-3 max-w-lg">
                      <p className="text-sm font-medium">{message.content}</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-full bg-[#f59e0b]/10 flex items-center justify-center shrink-0">
                      <Brain className="h-4 w-4 text-[#f59e0b]" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div className="bg-[#1a1a1a] rounded-2xl rounded-bl-md px-4 py-3">
                        <p className="text-zinc-300 text-sm leading-relaxed">
                          {message.content}
                        </p>

                        {/* Sources */}
                        {message.sources && message.sources.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-[#262626]">
                            <div className="flex flex-wrap gap-2">
                              {message.sources.map((source, i) => (
                                <div
                                  key={i}
                                  className="flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md bg-[#141414] border border-[#262626] text-zinc-400"
                                >
                                  {source.source === "Gmail" && (
                                    <Mail className="h-3 w-3 text-[#f59e0b]" />
                                  )}
                                  {source.source === "Notion" && (
                                    <FileText className="h-3 w-3 text-[#f59e0b]" />
                                  )}
                                  {source.source === "Drive" && (
                                    <File className="h-3 w-3 text-[#f59e0b]" />
                                  )}
                                  <span>
                                    {source.source} · {source.type}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-zinc-400 hover:text-white text-xs h-8"
                        >
                          <Copy className="h-3 w-3 mr-1" />
                          Copy
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-zinc-400 hover:text-white text-xs h-8"
                        >
                          <Share2 className="h-3 w-3 mr-1" />
                          Share
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-zinc-400 hover:text-white text-xs h-8"
                        >
                          <Bookmark className="h-3 w-3 mr-1" />
                          Save
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-zinc-400 hover:text-white h-8 w-8 p-0"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent className="bg-[#1a1a1a] border-[#262626]">
                            <DropdownMenuItem className="text-zinc-400 hover:text-white focus:text-white text-sm">
                              Create Agent
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-zinc-400 hover:text-white focus:text-white text-sm">
                              Generate Report
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      {/* Suggestions */}
                      {message.suggestions && message.suggestions.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {message.suggestions.map((s, i) => (
                            <button
                              key={i}
                              onClick={() => handleSuggestionClick(s)}
                              className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-full border border-[#262626] text-zinc-400 hover:text-white hover:border-[#f59e0b]/50 bg-[#1a1a1a] transition-colors"
                            >
                              <TrendingUp className="h-3 w-3" />
                              {s}
                              <ChevronRight className="h-3 w-3" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-3">
                <div className="h-8 w-8 rounded-full bg-[#f59e0b]/10 flex items-center justify-center shrink-0">
                  <Brain className="h-4 w-4 text-[#f59e0b]" />
                </div>
                <div className="bg-[#1a1a1a] rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex items-center gap-2 text-zinc-400">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Searching your data...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="border-t border-[#262626] p-4 bg-[#141414]">
          <div className="max-w-3xl mx-auto">
            <div className="flex gap-3">
              <Button
                variant="outline"
                size="icon"
                className="border-[#262626] text-zinc-400 hover:text-white hover:bg-[#1a1a1a]"
              >
                <Paperclip className="h-4 w-4" />
              </Button>
              <div className="flex-1 relative">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Ask Beevr anything about your company..."
                  className="h-11 bg-[#1a1a1a] border-[#262626] text-white placeholder:text-zinc-500 focus-visible:ring-[#f59e0b] focus-visible:border-[#f59e0b] pr-12"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-[#f59e0b] text-[#0a0a0a] hover:bg-[#f59e0b]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-3 text-xs text-zinc-500">
              <Clock className="h-3 w-3" />
              <span>Answering questions about your connected data sources</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}