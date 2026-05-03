import { createClient } from "@/lib/supabase/server";
import { getMiniMaxAI, generateAgentPlan } from "@/lib/minimax";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { prompt } = body;

  if (!prompt) {
    return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
  }

  try {
    // Try to use MiniMax AI for plan generation
    let plan;
    try {
      plan = await generateAgentPlan(prompt);
    } catch (aiError) {
      // Fallback to simple plan if AI fails
      console.error("MiniMax AI error:", aiError);
      plan = {
        name: `Agent: ${prompt.substring(0, 30)}`,
        description: prompt,
        steps: [
          "Analyze incoming request",
          "Process information",
          "Generate response",
          "Notify relevant parties",
        ],
        trigger: { type: "schedule", schedule: "Daily at 9 AM" },
        riskLevel: "yellow",
      };
    }

    return NextResponse.json({ plan });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate plan" },
      { status: 500 }
    );
  }
}
