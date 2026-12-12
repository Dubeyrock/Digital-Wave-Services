import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";

export const runtime = "nodejs";

type Lead = {
  name?: unknown;
  email?: unknown;
  service?: unknown;
  message?: unknown;
  companyWebsite?: unknown;
};

function isText(value: unknown): value is string {
  return typeof value === "string";
}

export async function POST(request: Request) {
  let lead: Lead;
  try {
    lead = (await request.json()) as Lead;
  } catch {
    return NextResponse.json({ message: "Please submit a valid enquiry." }, { status: 400 });
  }

  if (isText(lead.companyWebsite) && lead.companyWebsite.trim()) {
    return NextResponse.json({ message: "Thanks for your enquiry." });
  }

  const name = isText(lead.name) ? lead.name.trim() : "";
  const email = isText(lead.email) ? lead.email.trim() : "";
  const service = isText(lead.service) ? lead.service.trim() : "";
  const message = isText(lead.message) ? lead.message.trim() : "";

  if (!name || name.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !service || service.length > 100 || !message || message.length > 3000) {
    return NextResponse.json({ message: "Please check your details and try again." }, { status: 400 });
  }

  const database = getSupabaseAdminClient();
  if (!database) {
    return NextResponse.json(
      { message: "Enquiry storage is not configured yet. Please call us at +91 99107 25743." },
      { status: 503 },
    );
  }
  const { error: saveError } = await database.from("leads").insert({ name, email, service, message });
  if (saveError) {
    console.error("Lead could not be saved", { code: saveError.code });
    return NextResponse.json(
      { message: "We couldn’t save your enquiry just now. Please try again or call us at +91 99107 25743." },
      { status: 503 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_EMAIL_TO;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    return NextResponse.json(
      { message: "Your enquiry was saved, but the team email notification is not configured yet." },
      { status: 201 },
    );
  }

  let delivery: Response;
  try {
    delivery = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `New ${service} enquiry from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nService: ${service}\n\n${message}`,
      }),
    });
  } catch (error) {
    console.error("Lead email delivery request failed", {
      error: error instanceof Error ? error.message : "Unknown network error",
    });
    return NextResponse.json(
      { message: "Your enquiry was saved, but our team could not be notified by email. Please call +91 99107 25743." },
      { status: 201 },
    );
  }

  if (!delivery.ok) {
    console.error("Lead email delivery failed", { status: delivery.status });
    return NextResponse.json(
      { message: "Your enquiry was saved, but our team could not be notified by email. Please call +91 99107 25743." },
      { status: 201 },
    );
  }
  return NextResponse.json(
    { message: "Thanks for your enquiry — our team has been notified and will be in touch." },
    { status: 201 },
  );
}
