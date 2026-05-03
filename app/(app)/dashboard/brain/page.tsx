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
  Search,
  X,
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
import { createClient } from "@/lib/supabase/client";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  suggestions?: string[];
  streaming?: boolean;
}

interface Source {
  id: string;
  type: string;
  title: string;
  link: string;
  content: string;
  similarity: number;
}

interface Session {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  messages?: { count: number }[];
}

const initialMessages: Message[] = [
  {
    id: "welcome",
    role: "assistant",
    content: "Welcome to Beevr Brain! Ask me anything about your company data. I can search through your documents, emails, and other connected sources to find answers.",
    suggestions: [
      "What are customers complaining about?",
      "Show me recent team updates",
      "What does our pricing policy say?",
    ],
  },
];

export const dynamic = "force-dynamic";

export default function BrainChatPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [scope, setScope] = useState("workspace");
  const [timeRange, setTimeRange] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [showSessionList, setShowSessionList] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Load sessions on mount
  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const response = await fetch("/api/brain/chat");
      if (response.ok) {
        const data = await response.json();
        setSessions(data.sessions || []);
      }
    } catch (error) {
      console.error("Failed to load sessions:", error);
    }
  };

  const loadSessionMessages = async (sessionId: string) => {
    try {
      const response = await fetch(`/api/brain/chat/${sessionId}`);
      if (response.ok) {
        const data = await response.json();
        if (data.messages && data.messages.length > 0) {
          const mappedMessages = data.messages.map((m: any) => ({
            id: m.id,
            role: m.role,
            content: m.content,
            sources: m.sources || [],
          }));
          setMessages(mappedMessages);
        } else {
          setMessages([{
            id: "welcome",
            role: "assistant",
            content: "This is a new session. Ask me anything about your company!",
            suggestions: [
              "What are customers complaining about?",
              "Show me recent team updates",
              "What does our pricing policy say?",
            ],
          }]);
        }
        setCurrentSessionId(sessionId);
      }
    } catch (error) {
      console.error("Failed to load session messages:", error);
    }
  };

  const createNewSession = async () => {
    setCurrentSessionId(null);
    setMessages([{
      id: "welcome",
      role: "assistant",
      content: "Starting a new conversation! Ask me anything about your company.",
      suggestions: [
        "What are customers complaining about?",
        "Show me recent team updates",
        "What does our pricing policy say?",
      ],
    }]);
  };

  const deleteSession = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const response = await fetch(`/api/brain/chat/${sessionId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        setSessions(sessions.filter(s => s.id !== sessionId));
        if (currentSessionId === sessionId) {
          createNewSession();
        }
      }
    } catch (error) {
      console.error("Failed to delete session:", error);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    const query = input;
    setInput("");
    setIsLoading(true);
    setIsStreaming(true);

    // Add streaming assistant message
    const assistantMessageId = `assistant-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: assistantMessageId,
        role: "assistant",
        content: "",
        streaming: true,
      },
    ]);

    try {
      const response = await fetch("/api/brain/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          sessionId: currentSessionId,
          scope,
          timeRange,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to send message");
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let buffer = "";
      let fullResponse = "";
      const sources: Source[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            try {
              const parsed = JSON.parse(data);

              if (parsed.type === "text") {
                fullResponse += parsed.content;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMessageId
                      ? { ...m, content: fullResponse }
                      : m
                  )
                );
              } else if (parsed.type === "source") {
                if (parsed.source) {
                  sources.push(parsed.source);
                }
              } else if (parsed.type === "done") {
                if (parsed.sessionId) {
                  setCurrentSessionId(parsed.sessionId);
                  loadSessions();
                }
              } else if (parsed.type === "error") {
                console.error("Stream error:", parsed.message);
              }
            } catch {
              // Skip invalid JSON
            }
          }
        }
      }

      // Finalize the message
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMessageId
            ? { ...m, content: fullResponse, streaming: false, sources }
            : m
        )
      );

      // Generate suggestions
      if (fullResponse) {
        try {
          const suggestResponse = await fetch("/api/brain/suggestions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sessionId: currentSessionId,
              query,
              answer: fullResponse,
            }),
          });

          if (suggestResponse.ok) {
            const suggestData = await suggestResponse.json();
            if (suggestData.suggestions && suggestData.suggestions.length > 0) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMessageId
                    ? { ...m, suggestions: suggestData.suggestions }
                    : m
                )
              );
            }
          }
        } catch {
          // Suggestions are optional
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMessageId
            ? {
                ...m,
                content: "Sorry, I encountered an error. Please try again.",
                streaming: false,
              }
            : m
        )
      );
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
    }
  };

  const filteredSessions = sessions.filter((s) =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      {/* Left Sidebar - Chat Sessions */}
      <div className={`${showSessionList ? "w-64" : "w-0"} border-r border-border transition-all duration-200 overflow-hidden flex-shrink-0`}>
        <div className="w-64 p-4 h-full flex flex-col bg-muted/30">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Conversations</h3>
            <Button size="sm" variant="ghost" onClick={createNewSession}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 h-8 text-sm"
            />
          </div>

          {/* Sessions List */}
          <div className="flex-1 overflow-y-auto space-y-2">
            {filteredSessions.map((session) => (
              <button
                key={session.id}
                onClick={() => loadSessionMessages(session.id)}
                className={`w-full text-left p-2 rounded-lg transition-colors group ${
                  currentSessionId === session.id
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-muted"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{session.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(session.updated_at).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={(e) => deleteSession(session.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-destructive/10 rounded transition-all"
                  >
                    <Trash2 className="h-3 w-3 text-destructive" />
                  </button>
                </div>
              </button>
            ))}

            {filteredSessions.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No conversations yet
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile session toggle */}
        <div className="lg:hidden p-2 border-b border-border">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSessionList(!showSessionList)}
          >
            {showSessionList ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
            <span className="ml-2">Conversations</span>
          </Button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6">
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
                      {message.content}
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Brain className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 space-y-4 min-w-0">
                      <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                        <div className="text-foreground prose prose-sm max-w-none">
                          {message.content.split("\n").map((line, i) => (
                            <p key={i} className={line.startsWith("[Source") ? "text-sm text-muted-foreground mt-2" : ""}>
                              {line.startsWith("[Source") ? (
                                <span className="text-primary">{line}</span>
                              ) : (
                                line
                              )}
                            </p>
                          ))}
                        </div>

                        {/* Streaming indicator */}
                        {message.streaming && (
                          <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                            <Loader2 className="h-3 w-3 animate-spin" />
                            <span className="text-xs">Generating response...</span>
                          </div>
                        )}

                        {/* Sources */}
                        {message.sources && message.sources.length > 0 && (
                          <div className="mt-4 pt-4 border-t border-border">
                            <p className="text-xs text-muted-foreground mb-2">
                              Sources ({message.sources.length})
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {message.sources.map((source, i) => (
                                <div
                                  key={i}
                                  className="flex items-center gap-1.5 px-2 py-1 text-xs rounded-md bg-background border border-border hover:border-primary/50 transition-colors"
                                >
                                  {source.type === "gmail" && <Mail className="h-3 w-3" />}
                                  {source.type === "slack" && <MessageSquare className="h-3 w-3" />}
                                  {!["gmail", "slack"].includes(source.type) && <FileText className="h-3 w-3" />}
                                  <span className="truncate max-w-[150px]">{source.title}</span>
                                  <span className="text-muted-foreground text-[10px]">
                                    {Math.round(source.similarity * 100)}%
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Actions - only show when not streaming */}
                      {!message.streaming && message.content && (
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
                              <DropdownMenuItem onClick={() => navigator.clipboard.writeText(message.content)}>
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
                      )}

                      {/* Suggestions */}
                      {message.suggestions && message.suggestions.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {message.suggestions.map((s, i) => (
                            <button
                              key={i}
                              onClick={() => setInput(s)}
                              className="flex items-center gap-1 px-3 py-1.5 text-sm rounded-full border border-border hover:border-primary/50 hover:bg-muted/50 transition-colors"
                            >
                              <span>{s}</span>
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

            {isLoading && !isStreaming && (
              <div className="flex gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Brain className="h-4 w-4 text-primary" />
                </div>
                <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Processing...</span>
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
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                  placeholder="Ask Beevr anything about your company..."
                  className="pr-12 h-11"
                  disabled={isLoading}
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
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
            Connected Sources
          </h3>
          <div className="space-y-2">
            {[
              { name: "Gmail", count: 142 },
              { name: "Slack", count: 89 },
              { name: "Notion", count: 56 },
              { name: "Google Drive", count: 234 },
            ].map((source, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 rounded-lg border border-border"
              >
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{source.name}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {source.count} docs
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
