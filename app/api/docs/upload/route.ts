import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";

export async function POST(request: Request) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const visibility = formData.get("visibility") as string || "private";
  const team_id = formData.get("team_id") as string | null;
  const tags = JSON.parse(formData.get("tags") as string || "[]");
  const permissions = JSON.parse(
    formData.get("permissions") as string ||
      JSON.stringify({
        can_view: true,
        can_query: true,
        can_use_in_agents: true,
        can_externalize: false,
        can_download: true,
        can_reshare: false,
      })
  );

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const maxSize = 50 * 1024 * 1024;
  if (file.size > maxSize) {
    return NextResponse.json(
      { error: "File size exceeds 50MB limit" },
      { status: 400 }
    );
  }

  const allowedTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "text/plain",
    "text/markdown",
    "text/html",
  ];

  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json(
      { error: "File type not allowed" },
      { status: 400 }
    );
  }

  try {
    const fileExt = file.name.split(".").pop() || "bin";
    const fileName = `${randomUUID()}.${fileExt}`;
    const filePath = `documents/${user.id}/${fileName}`;

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const { error: uploadError } = await supabase.storage
      .from("documents")
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: `Upload failed: ${uploadError.message}` },
        { status: 500 }
      );
    }

    const { data: urlData } = supabase.storage
      .from("documents")
      .getPublicUrl(filePath);

    const { data: doc, error: docError } = await supabase
      .from("documents")
      .insert({
        name: file.name,
        file_type: fileExt,
        mime_type: file.type,
        file_size: file.size,
        storage_path: filePath,
        storage_url: urlData.publicUrl,
        visibility,
        team_id,
        owner_id: user.id,
        tags,
        permissions,
        indexing_status: "pending",
      })
      .select()
      .single();

    if (docError) {
      await supabase.storage.from("documents").remove([filePath]);
      return NextResponse.json(
        { error: `Database error: ${docError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      document: doc,
      message: "File uploaded successfully. Indexing will begin shortly.",
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
