import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import {
  calculatePpcManagementFee,
  checkoutPackages,
  paymentCurrency,
  toMinorUnits,
  type CheckoutPackage,
} from "@/lib/packages";
import { sendPaymentReceipt } from "@/lib/payment-receipt";
import { createPaymentReceiptPdf } from "@/lib/payment-receipt-pdf";
import {
  getStoredPaymentOrder,
  getSupabaseAdminClient,
  markPaymentPaid,
  markPaymentReceiptSent,
} from "@/lib/supabase-admin";
import { getStripeClient } from "@/lib/stripe";

export const runtime = "nodejs";

type VerificationInput = { provider?: unknown; orderId?: unknown; paymentId?: unknown; signature?: unknown };

function getExpectedAmount(plan: CheckoutPackage, rawBudget?: string) {
  if (plan.category !== "Google Ads / PPC") {
    return rawBudget === undefined ? plan.price : undefined;
  }
  if (!rawBudget || !/^\d+(?:\.\d{1,2})?$/.test(rawBudget)) return undefined;
  return calculatePpcManagementFee(plan, Number(rawBudget));
}

async function verifiedPaymentResponse(
  receipt: Parameters<typeof sendPaymentReceipt>[0],
  database: NonNullable<ReturnType<typeof getSupabaseAdminClient>>,
  emailAlreadySent = false,
) {
  const delivery = emailAlreadySent
    ? { sent: true as const }
    : await sendPaymentReceipt(receipt);
  if (delivery.sent && !emailAlreadySent) {
    await markPaymentReceiptSent(database, receipt.provider, receipt.orderId);
  }
  const pdf = await createPaymentReceiptPdf(receipt);
  const filename = `digital-wave-receipt-${receipt.orderId}.pdf`;
  return new NextResponse(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Receipt-Email-Sent": delivery.sent ? "true" : "false",
    },
  });
}

export async function POST(request: Request) {
  let input: VerificationInput;
  try {
    input = (await request.json()) as VerificationInput;
  } catch {
    return NextResponse.json({ message: "Invalid payment verification request." }, { status: 400 });
  }

  const { provider, orderId, paymentId, signature } = input;
  if (provider !== "razorpay" && provider !== "cashfree" && provider !== "stripe") {
    return NextResponse.json({ message: "Unsupported payment provider." }, { status: 400 });
  }
  const validOrderId = typeof orderId === "string" && (
    provider === "stripe"
      ? /^cs_(?:test|live)_[A-Za-z0-9]+$/.test(orderId)
      : /^order_[A-Za-z0-9]+$/.test(orderId) || /^ns_[a-f0-9]{24}$/.test(orderId)
  );
  if (!validOrderId) return NextResponse.json({ message: "Invalid payment order." }, { status: 400 });

  const database = getSupabaseAdminClient();
  if (!database) {
    return NextResponse.json({ message: "Payment records are not configured yet. Please contact our team." }, { status: 503 });
  }

  if (provider === "stripe") {
    const stripe = getStripeClient();
    if (process.env.PAYMENT_PROVIDER?.toLowerCase() !== "stripe" || !stripe) {
      return NextResponse.json({ message: "Stripe payment verification is not configured." }, { status: 503 });
    }

    let session: Awaited<ReturnType<typeof stripe.checkout.sessions.retrieve>>;
    try {
      session = await stripe.checkout.sessions.retrieve(orderId);
    } catch (error) {
      console.error("Stripe Checkout Session lookup failed", {
        error: error instanceof Error ? error.message : "Unknown Stripe error",
      });
      return NextResponse.json({ message: "Stripe could not confirm this payment." }, { status: 502 });
    }
    if (session.status !== "complete" || session.payment_status !== "paid") {
      return NextResponse.json({ message: "Stripe has not confirmed this payment yet. Please refresh this page shortly." }, { status: 409 });
    }

    const savedOrder = await getStoredPaymentOrder(database, "stripe", orderId);
    const savedPackage = savedOrder ? checkoutPackages.find((plan) => plan.id === savedOrder.packageId) : undefined;
    if (
      !savedOrder ||
      !savedPackage ||
      session.metadata?.package_id !== savedOrder.packageId ||
      session.amount_total !== savedOrder.amountMinor ||
      session.currency?.toUpperCase() !== savedOrder.currency ||
      savedOrder.currency !== paymentCurrency
    ) {
      return NextResponse.json({ message: "This Stripe payment does not match a valid saved order." }, { status: 400 });
    }

    const paymentIntentId = typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id;
    if (!await markPaymentPaid(database, { provider, orderId, paymentId: paymentIntentId })) {
      return NextResponse.json({ message: "Your payment was confirmed, but we could not save its record. Please contact our team." }, { status: 503 });
    }

    return verifiedPaymentResponse({
      provider,
      orderId,
      paymentReference: paymentIntentId || orderId,
      email: savedOrder.email,
      customerName: savedOrder.name,
      packageName: `${savedPackage.category} ${savedPackage.name}`,
      packageFeatures: [
        ...savedPackage.features,
        ...(savedPackage.category === "Google Ads / PPC" ? ["Advertising spend is not included in the management fee."] : []),
      ],
      amount: savedOrder.amountMinor / 100,
      description: savedOrder.description ?? undefined,
    }, database, Boolean(savedOrder.receiptSentAt));
  }

  if (provider === "razorpay") {
    if (typeof paymentId !== "string" || typeof signature !== "string") {
      return NextResponse.json({ message: "Payment verification details are incomplete." }, { status: 400 });
    }
    const keyId = process.env.RAZORPAY_KEY_ID;
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (process.env.PAYMENT_PROVIDER?.toLowerCase() !== "razorpay" || !keyId || !secret) {
      return NextResponse.json({ message: "Payment verification is not configured." }, { status: 503 });
    }
    const expected = createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest();
    const supplied = Buffer.from(signature, "hex");
    if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
      return NextResponse.json({ message: "Payment signature is invalid." }, { status: 400 });
    }
    const auth = Buffer.from(`${keyId}:${secret}`).toString("base64");
    const orderResponse = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`, {
      headers: { Authorization: `Basic ${auth}` },
    });
    if (!orderResponse.ok) {
      console.error("Razorpay order lookup failed", { status: orderResponse.status });
      return NextResponse.json({ message: "The payment provider could not confirm this order." }, { status: 502 });
    }
    const order = (await orderResponse.json()) as {
      id?: string;
      amount?: number;
      currency?: string;
      notes?: {
        package_id?: string;
        package_category?: string;
        monthly_ad_budget_usd?: string;
        customer_name?: string;
        customer_email?: string;
        description?: string;
      };
    };
    const expectedPackage = checkoutPackages.find((plan) => plan.id === order.notes?.package_id);
    const expectedAmount = expectedPackage
      ? getExpectedAmount(expectedPackage, order.notes?.monthly_ad_budget_usd)
      : undefined;
    if (
      !expectedPackage ||
      (order.notes?.package_category !== undefined && order.notes.package_category !== expectedPackage.category) ||
      expectedAmount === undefined ||
      order.id !== orderId ||
      order.currency !== paymentCurrency ||
      order.amount !== toMinorUnits(expectedAmount)
    ) {
      return NextResponse.json({ message: "This payment order does not match the selected package." }, { status: 400 });
    }
    const paymentResponse = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      headers: { Authorization: `Basic ${auth}` },
    });
    if (!paymentResponse.ok) {
      console.error("Razorpay payment lookup failed", { status: paymentResponse.status });
      return NextResponse.json({ message: "The payment provider could not confirm this payment." }, { status: 502 });
    }
    const payment = (await paymentResponse.json()) as { order_id?: string; status?: string; amount?: number; currency?: string };
    if (payment.order_id !== orderId || payment.status !== "captured" || payment.amount !== order.amount || payment.currency !== paymentCurrency) {
      return NextResponse.json({ message: "This payment has not been captured for the expected amount and currency." }, { status: 400 });
    }
    const saved = await markPaymentPaid(database, { provider, orderId, paymentId });
    if (!saved) {
      return NextResponse.json({ message: "Your payment was captured, but we could not save its record. Please contact our team before retrying." }, { status: 503 });
    }
    return verifiedPaymentResponse({
      provider: "razorpay",
      orderId,
      paymentReference: paymentId,
      email: order.notes?.customer_email ?? "",
      customerName: order.notes?.customer_name,
      packageName: `${expectedPackage.category} ${expectedPackage.name}`,
      packageFeatures: [
        ...expectedPackage.features,
        ...(expectedPackage.category === "Google Ads / PPC" ? ["Advertising spend is not included in the management fee."] : []),
      ],
      amount: expectedAmount,
      description: order.notes?.description,
    }, database);
  }

  if (provider === "cashfree") {
    if (process.env.PAYMENT_PROVIDER?.toLowerCase() !== "cashfree" || !process.env.CASHFREE_CLIENT_ID || !process.env.CASHFREE_CLIENT_SECRET) {
      return NextResponse.json({ message: "Payment verification is not configured." }, { status: 503 });
    }
    const environment = process.env.CASHFREE_ENV === "production" ? "production" : "sandbox";
    const baseUrl = environment === "production" ? "https://api.cashfree.com/pg" : "https://sandbox.cashfree.com/pg";
    const orderResponse = await fetch(`${baseUrl}/orders/${encodeURIComponent(orderId)}`, {
      headers: {
        "x-api-version": "2023-08-01",
        "x-client-id": process.env.CASHFREE_CLIENT_ID,
        "x-client-secret": process.env.CASHFREE_CLIENT_SECRET,
      },
    });
    if (!orderResponse.ok) {
      console.error("Cashfree order lookup failed", { status: orderResponse.status });
      return NextResponse.json({ message: "The payment provider could not confirm this payment." }, { status: 502 });
    }
    const order = (await orderResponse.json()) as {
      order_status?: string;
      order_amount?: number;
      order_currency?: string;
      order_note?: string;
      customer_details?: { customer_name?: string; customer_email?: string };
      order_tags?: { package_id?: string; package_category?: string; monthly_ad_budget_usd?: string; description?: string };
    };
    const taggedPackage = checkoutPackages.find((plan) => plan.id === order.order_tags?.package_id);
    const legacyPackageName = order.order_note?.replace(/ digital growth package$/, "");
    const expectedPackage = taggedPackage ?? checkoutPackages.find((plan) =>
      plan.category === "SEO" && plan.name === legacyPackageName
    );
    const expectedAmount = expectedPackage
      ? getExpectedAmount(expectedPackage, order.order_tags?.monthly_ad_budget_usd)
      : undefined;
    if (
      !expectedPackage ||
      (order.order_tags?.package_category !== undefined && order.order_tags.package_category !== expectedPackage.category) ||
      expectedAmount === undefined ||
      order.order_status !== "PAID" ||
      order.order_currency !== paymentCurrency ||
      order.order_amount !== expectedAmount
    ) {
      return NextResponse.json({ message: "This payment has not been confirmed." }, { status: 400 });
    }
    const saved = await markPaymentPaid(database, { provider, orderId });
    if (!saved) {
      return NextResponse.json({ message: "Your payment was confirmed, but we could not save its record. Please contact our team before retrying." }, { status: 503 });
    }
    return verifiedPaymentResponse({
      provider: "cashfree",
      orderId,
      paymentReference: orderId,
      email: order.customer_details?.customer_email ?? "",
      customerName: order.customer_details?.customer_name,
      packageName: `${expectedPackage.category} ${expectedPackage.name}`,
      packageFeatures: [
        ...expectedPackage.features,
        ...(expectedPackage.category === "Google Ads / PPC" ? ["Advertising spend is not included in the management fee."] : []),
      ],
      amount: expectedAmount,
      description: order.order_tags?.description,
    }, database);
  }

  return NextResponse.json({ message: "Unsupported payment provider." }, { status: 400 });
}
