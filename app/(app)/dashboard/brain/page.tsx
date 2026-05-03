"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Brain,
  Send,
  Paperclip,
  FileText,
  Mail,
  MessageSquare,
  ExternalLink,
  Bot,
  Copy,
  Share2,
  Bookmark,
  MoreHorizontal,
  ChevronRight,
  Loader2,
  Plus,
  Trash2,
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

interface Source {
  type: string;
  title: string;
  link: string;
  snippet?: string;
}

interface ChatSession {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export default function BrainChatPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [scope, setScope] = useState("workspace");
  const [timeRange, setTimeRange] = useState("week");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status, stop } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/brain/chat",
    }),
  });

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Fetch sessions on mount
  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const res = await fetch("/api/brain/sessions");
      if (res.ok) {
        const data = await res.json();
        setSessions(data.sessions || []);
      }
    } catch (error) {
      console.error("Failed to fetch sessions:", error);
    }
  };

  const createNewSession = async () => {
    try {
      const res = await fetch("/api/brain/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "New conversation",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSessions((prev) => [data.session, ...prev]);
        setCurrentSessionId(data.session.id);
        return data.session.id;
      }
    } catch (error) {
      console.error("Failed to create session:", error);
    }
    return null;
  };

  const deleteSession = async (sessionId: string) => {
    try {
      const res = await fetch(`/api/brain/sessions?sessionId=${sessionId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setSessions((prev) => prev.filter((s) => s.id !== sessionId));
        if (currentSessionId === sessionId) {
          setCurrentSessionId(null);
        }
      }
    } catch (error) {
      console.error("Failed to delete session:", error);
    }
  };

  const loadSessionMessages = async (sessionId: string) => {
    try {
      const res = await fetch(`/api/brain/messages?sessionId=${sessionId}`);
      if (res.ok) {
        const data = await res.json();
        // Convert messages to UI format
        // This would be used to restore chat history
      }
    } catch (error) {
      console.error("Failed to load messages:", error);
    }
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    // Create a new session if none exists
    let sessionId = currentSessionId;
    if (!sessionId) {
      sessionId = await createNewSession();
    }

    sendMessage(
      { text: input },
      {
        body: {
          sessionId: sessionId || "",
          scope,
        },
      }
    );
    setInput("");
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
  };

  const mockRecentQuestions = [
    "What are customers complaining about this week?",
    "Which deals closed last month?",
    "What does our refund policy say?",
    "Who owns the Acme account?",
  ];

  const mockSavedAnswers = [
    "Customer complaint summary - April",
    "Pricing FAQ for sales team",
    "Competitor analysis Q1",
  ];

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      {/* Left Sidebar - Chat History */}
      <div className="w-64 border-r border-border p-4 hidden lg:flex flex-col">
        <Button className="w-full mb-4" onClick={createNewSession}>
          <Plus className="h-4 w-4 mr-2" />
          New Chat
        </Button>

        <ScrollArea className="flex-1">
          <div className="space-y-1">
            {sessions.map((session) => (
              <div
                key={session.id}
                className={`group flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                  currentSessionId === session.id
                    ? "bg-muted"
                    : "hover:bg-muted/50"
                }`}
              >
                <button
                  className="flex-1 text-left text-sm truncate"
                  onClick={() => {
                    setCurrentSessionId(session.id);
                    loadSessionMessages(session.id);
                  }}
                >
                  {session.title}
                </button>
                <button
                  className="opacity-0 group-hover:opacity-100 p-1 hover:text-destructive transition-opacity"
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteSession(session.id);
                  }}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>

          {sessions.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              <p className="mb-2">No conversations yet</p>
              <p className="text-xs">Start a new chat to begin</p>
            </div>
          )}
        </ScrollArea>

        <div className="mt-4 pt-4 border-t border-border">
          <h3 className="text-sm font-semibold text-foreground mb-3">
            Suggested
          </h3>
          <div className="space-y-2">
            {mockRecentQuestions.map((q, i) => (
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

        <div className="mt-4">
          <h3 className="text-sm font-semibold text-foreground mb-3">Saved</h3>
          <div className="space-y-2">
            {mockSavedAnswers.map((a, i) => (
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
        <ScrollArea className="flex-1 p-6">
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.length === 0 && (
              <div className="text-center py-16">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                  <Brain className="h-8 w-8 text-primary" />
                </div>
                <h2 className="text-xl font-semibold mb-2">
                  Ask Beevr anything about your company
                </h2>
                <p className="text-muted-foreground max-w-md mx-auto">
                  I can search through your emails, Slack messages, docs, and
                  more to find answers.
                </p>
              </div>
            )}

            {messages.map((message) => (
              <div key={message.id}>
                {message.role === "user" ? (
                  <div className="flex justify-end">
                    <div className="bg-primary text-primary-foreground rounded-2xl rounded-br-md px-4 py-3 max-w-lg">
                      {message.parts
                        .filter((p) => p.type === "text")
                        .map((p, i) => (
                          <span key={i}>{p.type === "text" && p.text}</span>
                        ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Brain className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                        <p className="text-foreground whitespace-pre-wrap">
                          {message.parts
                            .filter((p) => p.type === "text")
                            .map((p, i) => (
                              <span key={i}>
                                {p.type === "text" && p.text}
                              </span>
                            ))}
                        </p>

                        {/* Sources */}
                        {sources.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-border">
                            <p className="text-xs text-muted-foreground mb-2">
                              Sources
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {sources.map((source, i) => (
                                <a
                                  key={i}
                                  href={source.link}
                                  target="_blank"
                                  rel="noopener noreferrer"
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
                      {suggestions.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {suggestions.map((s, i) => (
                            <button
                              key={i}
                              onClick={() => handleSuggestionClick(s)}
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

            {(status === "submitted" || status === "streaming") && (
              <div className="flex gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Brain className="h-4 w-4 text-primary" />
                </div>
                <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    {status === "streaming" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span className="text-sm">
                          Searching your company data...
                        </span>
                      </>
                    ) : (
                      <span className="text-sm">Thinking...</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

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
                  onKeyDown={(e) =>
                    e.key === "Enter" && !e.shiftKey && handleSend()
                  }
                  placeholder="Ask Beevr anything about your company..."
                  className="pr-12 h-11"
                />
                {status === "streaming" ? (
                  <button
                    onClick={stop}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors"
                  >
                    <span className="sr-only">Stop</span>
                    <span className="h-4 w-4 block">Stop</span>
                  </button>
                ) : (
                  <button
                    onClick={handleSend}
                    disabled={!input.trim()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                )}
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