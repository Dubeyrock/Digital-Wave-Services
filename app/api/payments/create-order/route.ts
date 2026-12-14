import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getSupabaseAdminClient, linkPaymentProviderOrder, savePendingPayment } from "@/lib/supabase-admin";
import {
  calculatePpcManagementFee,
  formatPrice,
  getCheckoutPackage,
  paymentCurrency,
  toMinorUnits,
} from "@/lib/packages";
import { getStripeClient } from "@/lib/stripe";
import { isPaymentProviderEnabled } from "@/lib/payment-providers";

export const runtime = "nodejs";

type OrderInput = { packageId?: unknown; name?: unknown; email?: unknown; phone?: unknown; description?: unknown; monthlyAdBudget?: unknown; provider?: unknown };

export async function POST(request: Request) {
  let input: OrderInput;
  try {
    input = (await request.json()) as OrderInput;
  } catch {
    return NextResponse.json({ message: "Invalid checkout request." }, { status: 400 });
  }

  const plan = typeof input.packageId === "string" ? getCheckoutPackage(input.packageId) : undefined;
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const phone = typeof input.phone === "string" ? input.phone.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const isPpc = plan?.category === "Google Ads / PPC";
  const monthlyAdBudget = isPpc && typeof input.monthlyAdBudget === "number" && Number.isFinite(input.monthlyAdBudget)
    ? Math.round(input.monthlyAdBudget * 100) / 100
    : undefined;
  if (
    (input.description !== undefined && typeof input.description !== "string") ||
    description.length > 200 ||
    !plan ||
    (!isPpc && input.monthlyAdBudget !== undefined) ||
    !name ||
    name.length > 100 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    phone.length > 20
  ) {
    return NextResponse.json({ message: "Please check your package and contact details." }, { status: 400 });
  }
  let amount: number;
  if (plan.category === "Google Ads / PPC") {
    if (monthlyAdBudget === undefined) {
      return NextResponse.json({ message: "Enter a valid monthly ad budget to calculate your PPC management fee." }, { status: 400 });
    }
    const managementFee = calculatePpcManagementFee(plan, monthlyAdBudget);
    if (managementFee === undefined) {
      return NextResponse.json({ message: "The monthly ad budget is outside the supported payment range." }, { status: 400 });
    }
    amount = managementFee;
  } else {
    amount = plan.price;
  }
  const orderDescription = description || (monthlyAdBudget !== undefined
    ? `Monthly PPC management fee for a ${formatPrice(monthlyAdBudget)} advertising budget.`
    : `${plan.category} ${plan.name} package.`);

  const provider = input.provider;
  if (provider !== "razorpay" && provider !== "stripe") {
    return NextResponse.json({ message: "Choose an available payment method." }, { status: 400 });
  }
  if (!isPaymentProviderEnabled(provider)) {
    return NextResponse.json({ message: "That payment method is not available right now. Please choose another method." }, { status: 400 });
  }
  const database = getSupabaseAdminClient();
  if (!database) {
    return NextResponse.json({ message: "Payment records are not configured yet. Please contact our team." }, { status: 503 });
  }
  const internalOrderId = `internal_${randomUUID()}`;
  const internalOrderSaved = await savePendingPayment(database, {
    provider,
    orderId: internalOrderId,
    name,
    email,
    phone,
    packageId: plan.id,
    packageCategory: plan.category,
    packageName: plan.name,
    amountMinor: toMinorUnits(amount),
    currency: paymentCurrency,
    monthlyAdBudget,
    description: orderDescription,
  });
  if (!internalOrderSaved) {
    return NextResponse.json({ message: "We could not safely create your order. Please try again or contact our team." }, { status: 503 });
  }

  if (provider === "stripe") {
    const stripe = getStripeClient();
    const configuredSiteUrl = process.env.SITE_URL?.trim();
    let siteOrigin: string | undefined;
    try {
      if (configuredSiteUrl) {
        const siteUrl = new URL(configuredSiteUrl);
        const isLocalHttp = siteUrl.protocol === "http:" && ["localhost", "127.0.0.1"].includes(siteUrl.hostname);
        if (siteUrl.protocol === "https:" || (process.env.NODE_ENV !== "production" && isLocalHttp)) {
          siteOrigin = siteUrl.origin;
        }
      }
    } catch {
      siteOrigin = undefined;
    }
    if (!stripe || !siteOrigin) {
      return NextResponse.json({ message: "Stripe checkout is not configured. Check the Stripe key and SITE_URL settings." }, { status: 503 });
    }

    try {
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        customer_email: email,
        line_items: [{
          price_data: {
            currency: paymentCurrency.toLowerCase(),
            product_data: {
              name: `${plan.category} — ${plan.name}`,
              description: orderDescription.slice(0, 500),
            },
            unit_amount: toMinorUnits(amount),
          },
          quantity: 1,
        }],
        success_url: `${siteOrigin}/pay-now?stripe_session_id={CHECKOUT_SESSION_ID}&package=${encodeURIComponent(plan.id)}`,
        cancel_url: `${siteOrigin}/pay-now?payment_cancelled=1&package=${encodeURIComponent(plan.id)}`,
        metadata: {
          package_id: plan.id,
          package_category: plan.category,
          ...(monthlyAdBudget !== undefined ? { monthly_ad_budget_usd: monthlyAdBudget.toFixed(2) } : {}),
        },
      });

      if (
        !session.id ||
        !session.url ||
        session.amount_total !== toMinorUnits(amount) ||
        session.currency?.toUpperCase() !== paymentCurrency
      ) {
        console.error("Stripe Checkout Session did not match the requested package", {
          packageId: plan.id,
          currency: session.currency,
        });
        return NextResponse.json({ message: "Stripe returned an unexpected checkout amount, currency, or session." }, { status: 502 });
      }

      if (!await linkPaymentProviderOrder(database, { provider, internalOrderId, providerOrderId: session.id })) {
        return NextResponse.json({ message: "We could not safely record this order. Please try again or contact our team." }, { status: 503 });
      }

      return NextResponse.json({
        provider,
        orderId: session.id,
        amount: session.amount_total,
        currency: paymentCurrency,
        checkoutUrl: session.url,
      });
    } catch (error) {
      console.error("Stripe Checkout Session creation failed", {
        error: error instanceof Error ? error.message : "Unknown Stripe error",
      });
      return NextResponse.json({ message: "Stripe could not start checkout. Please try again." }, { status: 502 });
    }
  }

  if (provider === "razorpay") {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) return NextResponse.json({ message: "Secure payments are not configured yet. Please contact our team." }, { status: 503 });

    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const orderResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: toMinorUnits(amount),
        currency: paymentCurrency,
        receipt: `ns_${randomUUID().replace(/-/g, "").slice(0, 24)}`,
        notes: {
          package_id: plan.id,
          package_category: plan.category,
          customer_name: name,
          customer_email: email,
          description: orderDescription,
          ...(isPpc && monthlyAdBudget !== undefined ? { monthly_ad_budget_usd: monthlyAdBudget.toFixed(2) } : {}),
        },
      }),
    });
    if (!orderResponse.ok) {
      console.error("Razorpay order creation failed", { status: orderResponse.status });
      return NextResponse.json({ message: "The payment provider could not start checkout. Please try again." }, { status: 502 });
    }
    const order = (await orderResponse.json()) as { id: string; amount: number; currency: string };
    if (order.amount !== toMinorUnits(amount) || order.currency !== paymentCurrency) {
      console.error("Razorpay order response did not match the requested package", { packageId: plan.id, currency: order.currency });
      return NextResponse.json({ message: "The payment provider returned an unexpected order amount or currency." }, { status: 502 });
    }
    if (!await linkPaymentProviderOrder(database, { provider, internalOrderId, providerOrderId: order.id })) {
      return NextResponse.json({ message: "We could not safely record this order. Please try again or contact our team." }, { status: 503 });
    }
    return NextResponse.json({ provider, orderId: order.id, amount: order.amount, currency: order.currency, keyId });
  }

  return NextResponse.json({ message: "Secure payments are not configured yet. Please contact our team." }, { status: 503 });
}
