import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { PaymentProvider } from "@/lib/payment-types";

let adminClient: SupabaseClient | undefined;

async function supabaseFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const request = new Request(input, init);
  const url = new URL(request.url);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && url.hostname === "localhost")) {
    throw new TypeError("Supabase requests must use HTTPS.");
  }

  const headers = new Headers(request.headers);
  headers.set("accept-encoding", "identity");
  const body = Buffer.from(await request.arrayBuffer());
  if (body.length > 0 && !headers.has("content-length")) {
    headers.set("content-length", String(body.length));
  }

  return new Promise((resolve, reject) => {
    const options = {
      method: request.method,
      headers: Object.fromEntries(headers.entries()),
      signal: request.signal,
      timeout: 20000,
    };
    const handleResponse = (response: import("node:http").IncomingMessage) => {
      const chunks: Buffer[] = [];
      response.on("data", (chunk: Buffer | string) => chunks.push(Buffer.from(chunk)));
      response.on("end", () => {
        const status = response.statusCode;
        if (!status) {
          reject(new Error("Supabase returned an invalid HTTP response."));
          return;
        }

        const responseHeaders = new Headers();
        for (const [name, value] of Object.entries(response.headers)) {
          if (Array.isArray(value)) {
            for (const entry of value) responseHeaders.append(name, entry);
          } else if (value !== undefined) {
            responseHeaders.append(name, value);
          }
        }
        const responseBody = status === 204 || status === 304 ? null : Buffer.concat(chunks);
        resolve(new Response(responseBody, {
          status,
          statusText: response.statusMessage,
          headers: responseHeaders,
        }));
      });
    };
    const outgoingRequest = url.protocol === "https:"
      ? httpsRequest(url, { ...options, family: 4 }, handleResponse)
      : httpRequest(url, options, handleResponse);

    outgoingRequest.on("timeout", () => outgoingRequest.destroy(new Error("Supabase request timed out.")));
    outgoingRequest.on("error", reject);
    if (body.length > 0) outgoingRequest.write(body);
    outgoingRequest.end();
  });
}

export function getSupabaseAdminClient() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) return undefined;

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return undefined;
  }
  if (parsedUrl.protocol !== "https:" && !(parsedUrl.protocol === "http:" && parsedUrl.hostname === "localhost")) {
    return undefined;
  }

  if (!adminClient) {
    adminClient = createClient(url, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        headers: { "User-Agent": "digital-wave-services-server" },
        fetch: supabaseFetch,
      },
    });
  }
  return adminClient;
}

type PendingPayment = {
  provider: PaymentProvider;
  orderId: string;
  name: string;
  email: string;
  phone: string;
  packageId: string;
  packageCategory: string;
  packageName: string;
  amountMinor: number;
  currency: string;
  monthlyAdBudget: number | undefined;
  description: string;
};

export type StoredPaymentOrder = {
  provider: PaymentProvider;
  orderId: string;
  paymentId: string | null;
  name: string;
  email: string;
  packageId: string;
  amountMinor: number;
  currency: string;
  description: string | null;
  status: "pending" | "paid";
  receiptSentAt: string | null;
};

function isPaymentProvider(value: unknown): value is PaymentProvider {
  return value === "razorpay" || value === "stripe";
}

function isStoredPaymentOrder(value: unknown): value is {
  provider: PaymentProvider;
  provider_order_id: string;
  provider_payment_id: string | null;
  customer_name: string;
  customer_email: string;
  package_id: string;
  amount_minor: number;
  currency: string;
  description: string | null;
  status: "pending" | "paid";
  receipt_sent_at: string | null;
} {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    isPaymentProvider(record.provider) &&
    typeof record.provider_order_id === "string" &&
    (typeof record.provider_payment_id === "string" || record.provider_payment_id === null) &&
    typeof record.customer_name === "string" &&
    typeof record.customer_email === "string" &&
    typeof record.package_id === "string" &&
    typeof record.amount_minor === "number" &&
    Number.isSafeInteger(record.amount_minor) &&
    typeof record.currency === "string" &&
    (typeof record.description === "string" || record.description === null) &&
    (record.status === "pending" || record.status === "paid") &&
    (typeof record.receipt_sent_at === "string" || record.receipt_sent_at === null)
  );
}

export async function savePendingPayment(client: SupabaseClient, payment: PendingPayment) {
  const { error } = await client.from("payment_orders").insert({
    provider: payment.provider,
    provider_order_id: payment.orderId,
    customer_name: payment.name,
    customer_email: payment.email,
    customer_phone: payment.phone || null,
    package_id: payment.packageId,
    package_category: payment.packageCategory,
    package_name: payment.packageName,
    amount_minor: payment.amountMinor,
    currency: payment.currency,
    monthly_ad_budget: payment.monthlyAdBudget ?? null,
    description: payment.description || null,
  });
  if (error) {
    console.error("Payment order could not be saved", {
      provider: payment.provider,
      code: error.code || "unknown",
      message: error.message,
    });
    return false;
  }
  return true;
}

export async function linkPaymentProviderOrder(
  client: SupabaseClient,
  input: { provider: PaymentProvider; internalOrderId: string; providerOrderId: string },
) {
  const { data, error } = await client
    .from("payment_orders")
    .update({ provider_order_id: input.providerOrderId })
    .eq("provider", input.provider)
    .eq("provider_order_id", input.internalOrderId)
    .select("id")
    .maybeSingle();
  if (error || !data) {
    console.error("Payment provider order could not be linked", {
      provider: input.provider,
      code: error?.code ?? "internal_order_not_found",
    });
    return false;
  }
  return true;
}

export async function getStoredPaymentOrder(
  client: SupabaseClient,
  provider: PaymentProvider,
  orderId: string,
): Promise<StoredPaymentOrder | undefined> {
  const { data, error } = await client
    .from("payment_orders")
    .select("provider, provider_order_id, provider_payment_id, customer_name, customer_email, package_id, amount_minor, currency, description, status, receipt_sent_at")
    .eq("provider", provider)
    .eq("provider_order_id", orderId)
    .maybeSingle();

  if (error || !isStoredPaymentOrder(data)) {
    console.error("Payment order lookup failed", {
      provider,
      code: error?.code ?? (data ? "invalid_record" : "order_not_found"),
    });
    return undefined;
  }

  return {
    provider: data.provider,
    orderId: data.provider_order_id,
    paymentId: data.provider_payment_id,
    name: data.customer_name,
    email: data.customer_email,
    packageId: data.package_id,
    amountMinor: data.amount_minor,
    currency: data.currency,
    description: data.description,
    status: data.status,
    receiptSentAt: data.receipt_sent_at,
  };
}

export async function markPaymentPaid(
  client: SupabaseClient,
  payment: { provider: PaymentProvider; orderId: string; paymentId?: string },
) {
  const { data, error } = await client
    .from("payment_orders")
    .update({
      status: "paid",
      provider_payment_id: payment.paymentId ?? null,
      paid_at: new Date().toISOString(),
    })
    .eq("provider", payment.provider)
    .eq("provider_order_id", payment.orderId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Verified payment could not be saved", {
      provider: payment.provider,
      code: error?.code ?? "order_not_found",
    });
    return false;
  }
  return true;
}

export async function markPaymentReceiptSent(
  client: SupabaseClient,
  provider: PaymentProvider,
  orderId: string,
): Promise<boolean> {
  const { data, error } = await client
    .from("payment_orders")
    .update({ receipt_sent_at: new Date().toISOString() })
    .eq("provider", provider)
    .eq("provider_order_id", orderId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    console.error("Payment receipt delivery status could not be saved", {
      provider,
      code: error?.code ?? "order_not_found",
    });
    return false;
  }
  return true;
}
