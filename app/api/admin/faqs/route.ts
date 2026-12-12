import { NextResponse } from "next/server";
import { hasFaqAdminSession } from "@/lib/faq-admin-auth";
import {
  isChatbotFaqRecord,
  maxManagedChatbotFaqs,
  toChatbotFaqInput,
  toChatbotFaqResponse,
} from "@/lib/chatbot-faqs";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";

export const runtime = "nodejs";

const faqColumns = "id, question, answer, keywords, is_active, is_suggestion, sort_order, created_at, updated_at";
const noStore = { "Cache-Control": "no-store" };
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function unauthorized() {
  return NextResponse.json({ message: "Please sign in to manage chatbot Q&A." }, { status: 401, headers: noStore });
}

function databaseUnavailable() {
  return NextResponse.json({ message: "FAQ storage is unavailable. Check the Supabase configuration and migration." }, { status: 503, headers: noStore });
}

function databaseFailure(error: { code?: string; message: string }) {
  console.error("Chatbot FAQ admin database request failed", {
    code: error.code || "unknown",
    message: error.message,
  });
  if (error.code === "23505") {
    return NextResponse.json({ message: "A question with that wording already exists." }, { status: 409, headers: noStore });
  }
  return databaseUnavailable();
}

export async function GET() {
  if (!(await hasFaqAdminSession())) return unauthorized();
  const database = getSupabaseAdminClient();
  if (!database) return databaseUnavailable();

  try {
    const { data, error } = await database
      .from("chatbot_faqs")
      .select(faqColumns)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true })
      .limit(maxManagedChatbotFaqs);
    if (error) return databaseFailure(error);

    const records = Array.isArray(data) ? data.filter(isChatbotFaqRecord) : [];
    return NextResponse.json({ faqs: records.map(toChatbotFaqResponse) }, { headers: noStore });
  } catch (error) {
    console.error("Chatbot FAQ admin list could not be loaded", {
      error: error instanceof Error ? error.message : "Unknown database error",
    });
    return databaseUnavailable();
  }
}

export async function POST(request: Request) {
  if (!(await hasFaqAdminSession())) return unauthorized();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Enter a valid FAQ question and answer." }, { status: 400, headers: noStore });
  }

  const faq = toChatbotFaqInput(body);
  if (!faq) {
    return NextResponse.json({ message: "Check the question, answer, keywords, and display order." }, { status: 400, headers: noStore });
  }
  const database = getSupabaseAdminClient();
  if (!database) return databaseUnavailable();

  try {
    const { count, error: countError } = await database
      .from("chatbot_faqs")
      .select("id", { count: "exact", head: true });
    if (countError) return databaseFailure(countError);
    if ((count ?? 0) >= maxManagedChatbotFaqs) {
      return NextResponse.json(
        { message: `You can save up to ${maxManagedChatbotFaqs} Q&A entries. Delete one before adding another.` },
        { status: 409, headers: noStore },
      );
    }

    const { data, error } = await database
      .from("chatbot_faqs")
      .insert({
        question: faq.question,
        answer: faq.answer,
        keywords: faq.keywords,
        is_active: faq.isActive,
        is_suggestion: faq.isSuggestion,
        sort_order: faq.sortOrder,
      })
      .select(faqColumns)
      .single();
    if (error) return databaseFailure(error);
    if (!isChatbotFaqRecord(data)) return databaseUnavailable();
    return NextResponse.json({ faq: toChatbotFaqResponse(data) }, { status: 201, headers: noStore });
  } catch (error) {
    console.error("Chatbot FAQ could not be created", {
      error: error instanceof Error ? error.message : "Unknown database error",
    });
    return databaseUnavailable();
  }
}

export async function PUT(request: Request) {
  if (!(await hasFaqAdminSession())) return unauthorized();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Enter a valid FAQ question and answer." }, { status: 400, headers: noStore });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "The FAQ update request is invalid." }, { status: 400, headers: noStore });
  }

  const record = body as Record<string, unknown>;
  if (typeof record.id !== "string" || !uuidPattern.test(record.id)) {
    return NextResponse.json({ message: "The FAQ identifier is invalid." }, { status: 400, headers: noStore });
  }
  const faq = toChatbotFaqInput(record);
  if (!faq) {
    return NextResponse.json({ message: "Check the question, answer, keywords, and display order." }, { status: 400, headers: noStore });
  }
  const database = getSupabaseAdminClient();
  if (!database) return databaseUnavailable();

  try {
    const { data, error } = await database
      .from("chatbot_faqs")
      .update({
        question: faq.question,
        answer: faq.answer,
        keywords: faq.keywords,
        is_active: faq.isActive,
        is_suggestion: faq.isSuggestion,
        sort_order: faq.sortOrder,
        updated_at: new Date().toISOString(),
      })
      .eq("id", record.id)
      .select(faqColumns)
      .maybeSingle();
    if (error) return databaseFailure(error);
    if (!data) return NextResponse.json({ message: "That FAQ could not be found." }, { status: 404, headers: noStore });
    if (!isChatbotFaqRecord(data)) return databaseUnavailable();
    return NextResponse.json({ faq: toChatbotFaqResponse(data) }, { headers: noStore });
  } catch (error) {
    console.error("Chatbot FAQ could not be updated", {
      error: error instanceof Error ? error.message : "Unknown database error",
    });
    return databaseUnavailable();
  }
}

export async function DELETE(request: Request) {
  if (!(await hasFaqAdminSession())) return unauthorized();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "The FAQ delete request is invalid." }, { status: 400, headers: noStore });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "The FAQ delete request is invalid." }, { status: 400, headers: noStore });
  }

  const record = body as Record<string, unknown>;
  if (typeof record.id !== "string" || !uuidPattern.test(record.id)) {
    return NextResponse.json({ message: "The FAQ identifier is invalid." }, { status: 400, headers: noStore });
  }
  const database = getSupabaseAdminClient();
  if (!database) return databaseUnavailable();

  try {
    const { data, error } = await database
      .from("chatbot_faqs")
      .delete()
      .eq("id", record.id)
      .select("id")
      .maybeSingle();
    if (error) return databaseFailure(error);
    if (!data) return NextResponse.json({ message: "That FAQ could not be found." }, { status: 404, headers: noStore });
    return NextResponse.json({ deleted: true }, { headers: noStore });
  } catch (error) {
    console.error("Chatbot FAQ could not be deleted", {
      error: error instanceof Error ? error.message : "Unknown database error",
    });
    return databaseUnavailable();
  }
}
