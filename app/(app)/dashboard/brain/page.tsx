"use client";

import { useState, useRef, useEffect } from "react";
import {
  Brain,
  Send,
  Paperclip,
  Sparkles,
  CheckCircle2,
  FileText,
  Mail,
  MessageSquare,
  ExternalLink,
  Bot,
  Copy,
  Share2,
  Bookmark,
  MoreHorizontal,
  Clock,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: { type: string; title: string; link: string }[];
  breakdown?: { issue: string; count: number; description: string }[];
  suggestions?: string[];
}

const initialMessages: Message[] = [
  {
    id: "1",
    role: "user",
    content: "What are customers complaining about this week?",
  },
  {
    id: "2",
    role: "assistant",
    content:
      "Based on your support inbox and Slack channels, customers are mostly complaining about:",
    breakdown: [
      {
        issue: "Onboarding delays",
        count: 6,
        description: "Mostly from new customers waiting on setup instructions",
      },
      {
        issue: "Billing confusion",
        count: 4,
        description: "Annual pricing and migration fees are unclear",
      },
      {
        issue: "Missing admin permissions",
        count: 3,
        description: "Enterprise users want stronger role controls",
      },
    ],
    sources: [
      { type: "Gmail", title: "Acme onboarding issue", link: "#" },
      { type: "Slack", title: "#support Apr 28 thread", link: "#" },
      { type: "Notion", title: "Onboarding FAQ", link: "#" },
    ],
    suggestions: [
      "Which customers are affected?",
      "Draft replies to these customers",
      "Create an agent to monitor this",
      "Generate product feedback report",
    ],
  },
];

const recentQuestions = [
  "What are customers complaining about this week?",
  "Which deals closed last month?",
  "What does our refund policy say?",
  "Who owns the Acme account?",
];

const savedAnswers = [
  "Customer complaint summary - April",
  "Pricing FAQ for sales team",
  "Competitor analysis Q1",
];

export default function BrainChatPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [scope, setScope] = useState("workspace");
  const [timeRange, setTimeRange] = useState("week");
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
      content: `I found relevant information about "${input}" across your connected sources. Here's what I discovered:`,
      sources: [
        { type: "Gmail", title: "Related email thread", link: "#" },
        { type: "Docs", title: "Documentation reference", link: "#" },
      ],
      suggestions: [
        "Tell me more about this",
        "Create an agent for this",
        "Share with team",
      ],
    };

    setMessages((prev) => [...prev, assistantMessage]);
    setIsLoading(false);
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      {/* Left Sidebar - Chat History */}
      <div className="w-64 border-r border-border p-4 hidden lg:block overflow-y-auto">
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-foreground mb-3">
            Recent Questions
          </h3>
          <div className="space-y-2">
            {recentQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => setInput(q)}
                className="w-full text-left text-sm text-muted-foreground hover:text-foreground p-2 rounded-lg hover:bg-muted transition-colors line-clamp-2"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-foreground mb-3">
            Saved Answers
          </h3>
          <div className="space-y-2">
            {savedAnswers.map((a, i) => (
              <button
                key={i}
                className="w-full text-left text-sm text-muted-foreground hover:text-foreground p-2 rounded-lg hover:bg-muted transition-colors flex items-center gap-2"
              >
                <Bookmark className="h-3 w-3 shrink-0" />
                <span className="line-clamp-1">{a}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.map((message) => (
              <div key={message.id}>
                {message.role === "user" ? (
                  <div className="flex justify-end">
                    <div className="bg-primary text-primary-foreground rounded-2xl rounded-br-md px-4 py-3 max-w-lg">
                      {message.content}
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Brain className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                        <p className="text-foreground">{message.content}</p>

                        {/* Breakdown */}
                        {message.breakdown && (
                          <div className="mt-4 space-y-3">
                            {message.breakdown.map((item, i) => (
                              <div
                                key={i}
                                className="flex items-start gap-2 text-sm"
                              >
                                <CheckCircle2 className="h-4 w-4 text-success shrink-0 mt-0.5" />
                                <div>
                                  <span className="font-medium text-foreground">
                                    {item.issue}
                                  </span>
                                  <span className="text-muted-foreground">
                                    {" "}
                                    ({item.count} mentions)
                                  </span>
                                  <p className="text-muted-foreground text-xs mt-0.5">
                                    {item.description}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Sources */}
                        {message.sources && (
                          <div className="mt-4 pt-4 border-t border-border">
                            <p className="text-xs text-muted-foreground mb-2">
                              Sources
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {message.sources.map((source, i) => (
                                <a
                                  key={i}
                                  href={source.link}
                                  className="flex items-center gap-1.5 px-2 py-1 text-xs rounded-md bg-background border border-border hover:border-primary/50 transition-colors"
                                >
                                  {source.type === "Gmail" && (
                                    <Mail className="h-3 w-3" />
                                  )}
                                  {source.type === "Slack" && (
                                    <MessageSquare className="h-3 w-3" />
                                  )}
                                  {source.type === "Notion" && (
                                    <FileText className="h-3 w-3" />
                                  )}
                                  {source.type === "Docs" && (
                                    <FileText className="h-3 w-3" />
                                  )}
                                  <span>{source.title}</span>
                                  <ExternalLink className="h-2.5 w-2.5" />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="secondary">
                          <Bot className="h-3 w-3 mr-1" />
                          Create Agent
                        </Button>
                        <Button size="sm" variant="outline">
                          <FileText className="h-3 w-3 mr-1" />
                          Generate Report
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="sm" variant="ghost">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem>
                              <Copy className="h-4 w-4 mr-2" />
                              Copy
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Share2 className="h-4 w-4 mr-2" />
                              Share
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Bookmark className="h-4 w-4 mr-2" />
                              Save to Collection
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      {/* Suggestions */}
                      {message.suggestions && (
                        <div className="flex flex-wrap gap-2">
                          {message.suggestions.map((s, i) => (
                            <button
                              key={i}
                              onClick={() => setInput(s)}
                              className="flex items-center gap-1 px-3 py-1.5 text-sm rounded-full border border-border hover:border-primary/50 hover:bg-muted/50 transition-colors"
                            >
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
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Brain className="h-4 w-4 text-primary" />
                </div>
                <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Searching your company data...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="border-t border-border p-4 bg-background">
          <div className="max-w-3xl mx-auto">
            <div className="flex gap-3 mb-3">
              <Select value={scope} onValueChange={setScope}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="workspace">Whole workspace</SelectItem>
                  <SelectItem value="sales">Sales</SelectItem>
                  <SelectItem value="support">Support</SelectItem>
                  <SelectItem value="product">Product</SelectItem>
                </SelectContent>
              </Select>
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">Today</SelectItem>
                  <SelectItem value="week">This week</SelectItem>
                  <SelectItem value="month">This month</SelectItem>
                  <SelectItem value="all">All time</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" size="icon">
                <Paperclip className="h-4 w-4" />
              </Button>
              <div className="flex-1 relative">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Ask Beevr anything about your company..."
                  className="pr-12 h-11"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Context */}
      <div className="w-72 border-l border-border p-4 hidden xl:block overflow-y-auto">
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-foreground mb-3">
            Query Scope
          </h3>
          <div className="p-3 rounded-lg bg-muted text-sm">
            <p className="text-muted-foreground">Searching across:</p>
            <ul className="mt-2 space-y-1">
              <li className="flex items-center gap-2">
                <Mail className="h-3 w-3" />
                <span>Gmail support label</span>
              </li>
              <li className="flex items-center gap-2">
                <MessageSquare className="h-3 w-3" />
                <span>Slack #support</span>
              </li>
              <li className="flex items-center gap-2">
                <FileText className="h-3 w-3" />
                <span>Support Knowledge Base</span>
              </li>
            </ul>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-foreground mb-3">
            Related Docs
          </h3>
          <div className="space-y-2">
            {["Support FAQ", "Onboarding Guide", "Refund Policy"].map(
              (doc, i) => (
                <a
                  key={i}
                  href="#"
                  className="block p-3 rounded-lg border border-border hover:border-primary/50 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{doc}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Last updated 2 days ago
                  </p>
                </a>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
