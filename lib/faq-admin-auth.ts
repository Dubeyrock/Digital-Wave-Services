import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const faqAdminCookieName = "dw_faq_admin";
const sessionDurationSeconds = 8 * 60 * 60;

type AdminConfig = {
  username: string;
  password: string;
  sessionSecret: string;
};

function getAdminConfig(): AdminConfig | undefined {
  const username = process.env.FAQ_ADMIN_USERNAME?.trim();
  const password = process.env.FAQ_ADMIN_PASSWORD;
  const sessionSecret = process.env.FAQ_ADMIN_SESSION_SECRET;
  if (
    !username ||
    !password ||
    password.length < 16 ||
    !sessionSecret ||
    Buffer.byteLength(sessionSecret, "utf8") < 32
  ) {
    return undefined;
  }
  return { username, password, sessionSecret };
}

function constantTimeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left, "utf8");
  const rightBuffer = Buffer.from(right, "utf8");
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export function checkFaqAdminCredentials(username: string, password: string) {
  const config = getAdminConfig();
  if (!config) return "not_configured" as const;
  const usernameMatches = constantTimeEqual(username, config.username);
  const passwordMatches = constantTimeEqual(password, config.password);
  return usernameMatches && passwordMatches ? "valid" as const : "invalid" as const;
}

function signExpiry(expiry: string, config: AdminConfig) {
  const signingKey = `${config.sessionSecret}:${config.username}:${config.password}`;
  return createHmac("sha256", signingKey).update(`faq-admin:${expiry}`).digest("base64url");
}

export function createFaqAdminSessionToken() {
  const config = getAdminConfig();
  if (!config) throw new Error("FAQ admin authentication is not configured.");
  const expiry = String(Date.now() + sessionDurationSeconds * 1000);
  return `${expiry}.${signExpiry(expiry, config)}`;
}

export function isFaqAdminSessionValid(token: string | undefined) {
  if (!token) return false;
  const separator = token.indexOf(".");
  if (separator <= 0) return false;
  const expiry = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (!/^\d{13}$/.test(expiry) || Number(expiry) <= Date.now()) return false;

  const config = getAdminConfig();
  if (!config) return false;
  return constantTimeEqual(signature, signExpiry(expiry, config));
}

export async function hasFaqAdminSession() {
  const cookieStore = await cookies();
  return isFaqAdminSessionValid(cookieStore.get(faqAdminCookieName)?.value);
}

export const faqAdminCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: sessionDurationSeconds,
};
