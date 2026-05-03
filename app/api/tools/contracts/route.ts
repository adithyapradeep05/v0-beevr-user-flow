import { createDocuSealContract, ContractRequest } from "@/lib/docuseal";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as Partial<ContractRequest>;

  if (!body.recipientEmail || !body.recipientEmail.includes("@")) {
    return NextResponse.json(
      { error: "A valid recipientEmail is required" },
      { status: 400 }
    );
  }

  try {
    const result = await createDocuSealContract({
      recipientEmail: body.recipientEmail,
      recipientName: body.recipientName,
      contractType: body.contractType || "Service Agreement",
      subject: body.subject || "Contract ready for signature",
      context: body.context,
      terms: body.terms,
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create contract" },
      { status: 500 }
    );
  }
}
