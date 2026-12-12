import { getSupabaseAdminClient } from "@/lib/supabase-admin";

export type ChatbotFaqRecord = {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
  is_active: boolean;
  is_suggestion: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type ChatbotFaqInput = {
  question: string;
  answer: string;
  keywords: string[];
  isActive: boolean;
  isSuggestion: boolean;
  sortOrder: number;
};

export const maxManagedChatbotFaqs = 100;

export function isChatbotFaqRecord(value: unknown): value is ChatbotFaqRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.question === "string" &&
    typeof record.answer === "string" &&
    Array.isArray(record.keywords) &&
    record.keywords.every((keyword) => typeof keyword === "string") &&
    typeof record.is_active === "boolean" &&
    typeof record.is_suggestion === "boolean" &&
    typeof record.sort_order === "number" &&
    typeof record.created_at === "string" &&
    typeof record.updated_at === "string"
  );
}

export function toChatbotFaqInput(value: unknown): ChatbotFaqInput | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as Record<string, unknown>;
  if (
    typeof record.question !== "string" ||
    typeof record.answer !== "string" ||
    !Array.isArray(record.keywords) ||
    !record.keywords.every((keyword) => typeof keyword === "string") ||
    typeof record.isActive !== "boolean" ||
    typeof record.isSuggestion !== "boolean" ||
    typeof record.sortOrder !== "number" ||
    !Number.isInteger(record.sortOrder)
  ) {
    return undefined;
  }

  const question = record.question.trim();
  const answer = record.answer.trim();
  const keywords = [...new Set(record.keywords.map((keyword: string) => keyword.trim()).filter(Boolean))];
  if (
    !question ||
    question.length > 180 ||
    !answer ||
    answer.length > 4000 ||
    keywords.length === 0 ||
    keywords.length > 12 ||
    keywords.some((keyword) => keyword.length > 60) ||
    record.sortOrder < 0 ||
    record.sortOrder > 10000
  ) {
    return undefined;
  }

  return {
    question,
    answer,
    keywords,
    isActive: record.isActive,
    isSuggestion: record.isSuggestion,
    sortOrder: record.sortOrder,
  };
}

export function toChatbotFaqResponse(record: ChatbotFaqRecord) {
  return {
    id: record.id,
    question: record.question,
    answer: record.answer,
    keywords: record.keywords,
    isActive: record.is_active,
    isSuggestion: record.is_suggestion,
    sortOrder: record.sort_order,
    createdAt: record.created_at,
    updatedAt: record.updated_at,
  };
}

function normalizePhrase(value: string) {
  return value.toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export async function getManagedFaqAnswer(message: string) {
  const database = getSupabaseAdminClient();
  if (!database) return undefined;

  const { data, error } = await database
    .from("chatbot_faqs")
    .select("question, answer, keywords")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .limit(maxManagedChatbotFaqs);
  if (error) {
    console.error("WaveGuide managed FAQs could not be loaded", {
      code: error.code || "unknown",
      message: error.message,
    });
    return undefined;
  }

  const query = normalizePhrase(message);
  const queryWithBoundaries = ` ${query} `;
  const records = Array.isArray(data) ? data : [];
  for (const value of records) {
    if (!value || typeof value !== "object") continue;
    const record = value as Record<string, unknown>;
    if (typeof record.question !== "string" || typeof record.answer !== "string") continue;
    const phrases = [
      record.question,
      ...(Array.isArray(record.keywords)
        ? record.keywords.filter((keyword): keyword is string => typeof keyword === "string")
        : []),
    ];
    const matched = phrases.some((phrase) => {
      const normalized = normalizePhrase(phrase);
      return normalized && queryWithBoundaries.includes(` ${normalized} `);
    });
    if (matched) return record.answer.trim() || undefined;
  }
  return undefined;
}
