import { NextResponse } from "next/server";
import {
  checkFaqAdminCredentials,
  createFaqAdminSessionToken,
  faqAdminCookieName,
  faqAdminCookieOptions,
} from "@/lib/faq-admin-auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ message: "Please enter your admin username and password." }, { status: 400 });
  }

  if (!input || typeof input !== "object") {
    return NextResponse.json({ message: "Please enter your admin username and password." }, { status: 400 });
  }
  const credentials = input as Record<string, unknown>;
  if (
    typeof credentials.username !== "string" ||
    credentials.username.length > 100 ||
    typeof credentials.password !== "string" ||
    credentials.password.length > 256
  ) {
    return NextResponse.json({ message: "Please enter your admin username and password." }, { status: 400 });
  }

  const result = checkFaqAdminCredentials(credentials.username, credentials.password);
  if (result === "not_configured") {
    return NextResponse.json({ message: "Admin login is not configured. Set the FAQ admin environment variables and restart the server." }, { status: 503 });
  }
  if (result !== "valid") {
    return NextResponse.json({ message: "The username or password is incorrect." }, { status: 401 });
  }

  const response = NextResponse.json({ authenticated: true });
  response.cookies.set(faqAdminCookieName, createFaqAdminSessionToken(), faqAdminCookieOptions);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set(faqAdminCookieName, "", { ...faqAdminCookieOptions, maxAge: 0 });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
