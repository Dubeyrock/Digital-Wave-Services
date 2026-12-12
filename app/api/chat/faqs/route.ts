import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";

export const runtime = "nodejs";

export async function GET() {
  const database = getSupabaseAdminClient();
  if (!database) {
    return NextResponse.json({ message: "Quick questions are not configured." }, { status: 503 });
  }

  try {
    const { data, error } = await database
      .from("chatbot_faqs")
      .select("id, question")
      .eq("is_active", true)
      .eq("is_suggestion", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true })
      .limit(4);
    if (error) {
      console.error("WaveGuide suggestions could not be loaded", {
        code: error.code || "unknown",
        message: error.message,
      });
      return NextResponse.json({ message: "Quick questions are temporarily unavailable." }, { status: 503 });
    }

    const questions = Array.isArray(data)
      ? data.filter((item): item is { id: string; question: string } =>
        Boolean(item) &&
        typeof item.id === "string" &&
        typeof item.question === "string"
      )
      : [];
    return NextResponse.json({ questions }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("WaveGuide suggestions could not be loaded", {
      error: error instanceof Error ? error.message : "Unknown database error",
    });
    return NextResponse.json({ message: "Quick questions are temporarily unavailable." }, { status: 503 });
  }
}
