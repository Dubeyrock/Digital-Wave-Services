import Stripe from "stripe";
import { NextResponse } from "next/server";
import { getCheckoutPackage } from "@/lib/packages";
import { sendPaymentReceipt } from "@/lib/payment-receipt";
import {
  getSupabaseAdminClient,
  getStoredPaymentOrder,
  markPaymentPaid,
  markPaymentReceiptSent,
} from "@/lib/supabase-admin";
import { getStripeClient } from "@/lib/stripe";

export const runtime = "nodejs";

const handledEvents = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
]);

export async function POST(request: Request) {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  const signature = request.headers.get("stripe-signature");
  if (!stripe || !webhookSecret || !signature) {
    return NextResponse.json({ message: "Stripe webhook is not configured." }, { status: 503 });
  }

  let event: Stripe.Event;
  try {
    const rawBody = await request.text();
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (error) {
    console.error("Stripe webhook signature verification failed", {
      error: error instanceof Error ? error.message : "Invalid webhook request",
    });
    return NextResponse.json({ message: "Invalid Stripe webhook signature." }, { status: 400 });
  }

  if (!handledEvents.has(event.type)) {
    return NextResponse.json({ received: true });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  if (session.mode !== "payment" || session.payment_status !== "paid") {
    return NextResponse.json({ received: true });
  }

  const database = getSupabaseAdminClient();
  if (!database) {
    console.error("Stripe webhook could not access payment storage");
    return NextResponse.json({ message: "Payment storage is unavailable." }, { status: 503 });
  }

  try {
    const payment = await getStoredPaymentOrder(database, "stripe", session.id);
    if (!payment) {
      return NextResponse.json({ message: "The Stripe order is not available yet." }, { status: 503 });
    }

    const plan = getCheckoutPackage(payment.packageId);
    if (
      !plan ||
      session.metadata?.package_id !== payment.packageId ||
      session.amount_total !== payment.amountMinor ||
      session.currency?.toUpperCase() !== payment.currency
    ) {
      console.error("Stripe webhook order does not match the saved payment", {
        eventId: event.id,
        orderId: session.id,
      });
      return NextResponse.json({ message: "Stripe order details did not match." }, { status: 400 });
    }

    const paymentIntentId = typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id;
    if (!await markPaymentPaid(database, { provider: "stripe", orderId: session.id, paymentId: paymentIntentId })) {
      return NextResponse.json({ message: "The verified payment could not be saved." }, { status: 503 });
    }

    if (payment.receiptSentAt) return NextResponse.json({ received: true });

    const delivery = await sendPaymentReceipt({
      provider: "stripe",
      orderId: payment.orderId,
      paymentReference: paymentIntentId || session.id,
      email: payment.email,
      customerName: payment.name,
      packageName: `${plan.category} ${plan.name}`,
      packageFeatures: [
        ...plan.features,
        ...(plan.category === "Google Ads / PPC" ? ["Advertising spend is not included in the management fee."] : []),
      ],
      amount: payment.amountMinor / 100,
      description: payment.description ?? undefined,
    });
    if (!delivery.sent) {
      console.error("Stripe payment receipt will be retried after delivery failure", {
        orderId: payment.orderId,
        reason: delivery.reason,
      });
      return NextResponse.json({ message: "The payment receipt could not be delivered." }, { status: 500 });
    }

    if (!await markPaymentReceiptSent(database, "stripe", payment.orderId)) {
      return NextResponse.json({ message: "The receipt delivery status could not be saved." }, { status: 503 });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook payment processing failed", {
      eventId: event.id,
      error: error instanceof Error ? error.message : "Unknown payment processing error",
    });
    return NextResponse.json({ message: "The Stripe payment could not be processed." }, { status: 500 });
  }
}
