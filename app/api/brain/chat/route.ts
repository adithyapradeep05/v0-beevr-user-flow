import { createClient } from "@/lib/supabase/server";
import { streamText, UIMessage, convertToModelMessages } from "ai";
import { gateway } from "ai";

// RAG query function - connects to BEE-6 RAG pipeline
async function queryRAG(query: string, scope: string, orgId: string) {
  // In production, this would call the BEE-6 query endpoint
  // For now, we simulate a RAG response
  const mockSources = [
    {
      type: "Gmail",
      title: "Support Thread - Customer Feedback",
      link: "#",
      snippet: "Customer mentioned issues with onboarding...",
    },
    {
      type: "Slack",
      title: "#support Apr 28 thread",
      link: "#",
      snippet: "Discussion about delayed onboarding...",
    },
    {
      type: "Notion",
      title: "Onboarding FAQ",
      link: "#",
      snippet: "Step-by-step guide for new customer setup...",
    },
  ];

  // Generate follow-up suggestions based on context
  const mockSuggestions = [
    "Which customers are affected?",
    "Draft replies to these customers",
    "Create an agent to monitor this",
    "Generate product feedback report",
  ];

  return {
    sources: mockSources,
    suggestions: mockSuggestions,
    context: `Based on your ${scope} data, I found relevant information about: "${query}". This includes feedback from customers about onboarding, billing, and permissions.`,
  };
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new Response("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const { messages, sessionId, scope = "workspace" } = body as {
      messages: UIMessage[];
      sessionId: string;
      scope: string;
    };

    // Get user profile for org_id
    const { data: profile } = await supabase
      .from("profiles")
      .select("org_id")
      .eq("id", user.id)
      .single();

    if (!profile?.org_id) {
      return new Response("Organization not found", { status: 400 });
    }

    // Extract the latest user message
    const latestMessage = messages[messages.length - 1];
    const userQuery =
      latestMessage.parts
        ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
        .map((p) => p.text)
        .join("") || "";

    // Query RAG pipeline for context
    const ragResult = await queryRAG(userQuery, scope, profile.org_id);

    // Build the system prompt with RAG context
    const systemPrompt = `You are Beevr, an AI assistant that helps teams search and analyze their company data.
You have access to the following context from the user's connected data sources:
${ragResult.context}

When answering:
1. Be concise and helpful
2. Reference specific sources when available
3. Suggest relevant follow-up actions
4. Break down complex answers with structured information

Available sources: ${ragResult.sources.map((s) => s.title).join(", ")}`;

    // Stream response using AI SDK
    const result = streamText({
      model: gateway("anthropic/claude-sonnet-4.5"),
      system: systemPrompt,
      messages: await convertToModelMessages(messages),
    });

    // Create assistant message in database
    const { error: msgError } = await supabase
      .from("chat_messages")
      .insert({
        session_id: sessionId,
        role: "assistant",
        content: "", // Will be updated with full response
        sources_json: ragResult.sources,
      });

    if (msgError) {
      console.error("Failed to create assistant message:", msgError);
    }

    // Return streaming response
    return result.toUIMessageStreamResponse({
      headers: {
        "X-Sources": JSON.stringify(ragResult.sources),
        "X-Suggestions": JSON.stringify(ragResult.suggestions),
        "X-Session-Id": sessionId,
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return new Response("Internal server error", { status: 500 });
  }
}