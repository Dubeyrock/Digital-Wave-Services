import { formatPrice } from "@/lib/packages";
import { createPaymentReceiptPdf } from "@/lib/payment-receipt-pdf";
import type { PaymentProvider } from "@/lib/payment-types";

export type PaymentReceipt = {
  provider: PaymentProvider;
  orderId: string;
  paymentReference: string;
  email: string;
  customerName?: string;
  packageName: string;
  packageFeatures?: readonly string[];
  amount: number;
  description?: string;
};

type ReceiptDelivery =
  | { sent: true }
  | { sent: false; reason: "not_configured" | "invalid_recipient" | "delivery_failed" };

function escapeHtml(value: string) {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  };
  return value.replace(/[&<>"']/g, (character) => entities[character]);
}

export async function sendPaymentReceipt(receipt: PaymentReceipt): Promise<ReceiptDelivery> {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(receipt.email) || receipt.email.length > 254) {
    console.error("Payment receipt has no valid customer email", { provider: receipt.provider, orderId: receipt.orderId });
    return { sent: false, reason: "invalid_recipient" };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) {
    console.error("Payment receipt email is not configured");
    return { sent: false, reason: "not_configured" };
  }

  const customerName = receipt.customerName?.trim() || "there";
  const description = receipt.description?.trim();
  const amount = formatPrice(receipt.amount);
  const safeName = escapeHtml(customerName);
  const safePackage = escapeHtml(receipt.packageName);
  const safeAmount = escapeHtml(amount);
  const safeOrderId = escapeHtml(receipt.orderId);
  const safePaymentReference = escapeHtml(receipt.paymentReference);
  const providerName = receipt.provider === "razorpay"
    ? "Razorpay"
    : receipt.provider === "cashfree"
      ? "Cashfree"
      : "Stripe";
  const safeProvider = escapeHtml(providerName);
  const safeDescription = description ? escapeHtml(description) : "";

  const text = [
    `Hi ${customerName},`,
    "",
    "Your payment has been successfully received and verified. Your PDF receipt is attached.",
    `Package: ${receipt.packageName}`,
    `Amount: ${amount}`,
    `Payment method: ${providerName}`,
    `Order reference: ${receipt.orderId}`,
    `Payment reference: ${receipt.paymentReference}`,
    ...(description ? [`Description: ${description}`] : []),
    "",
    "This payment receipt is not a tax invoice.",
    "Thank you,",
    "Digital Wave Services",
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:32px 16px;background:#f1f3f6;color:#202b3d;font-family:Arial,Helvetica,sans-serif">
    <table role="presentation" style="width:100%;max-width:600px;margin:0 auto;border-collapse:collapse;background:#fff;border:1px solid #e0e4e9">
      <tr>
        <td style="padding:25px 32px;background:#263a52;border-bottom:4px solid #e7a085">
          <p style="margin:0;color:#fff;font-size:16px;font-weight:700;letter-spacing:.3px">Digital Wave Services</p>
          <p style="margin:6px 0 0;color:#cbd5e1;font-size:11px;letter-spacing:1.5px;text-transform:uppercase">Payment confirmation</p>
        </td>
      </tr>
      <tr>
        <td style="padding:32px">
          <p style="display:inline-block;margin:0 0 14px;padding:7px 10px;border-radius:20px;background:#edf5ee;color:#326344;font-size:11px;font-weight:700">PAYMENT SUCCESSFUL</p>
          <h1 style="margin:0 0 12px;color:#202b3d;font-size:25px;line-height:1.3">Thank you, ${safeName}</h1>
          <p style="margin:0;color:#586575;font-size:14px;line-height:1.7">Your payment has been verified successfully. We’re pleased to confirm your service order. A PDF receipt is attached for your records.</p>

          <h2 style="margin:28px 0 10px;color:#263a52;font-size:14px">Payment summary</h2>
          <table role="presentation" style="width:100%;border-collapse:collapse;border-top:1px solid #e5e9ed;font-size:13px">
            <tr><td style="padding:11px 0;border-bottom:1px solid #e5e9ed;color:#647183">Service package</td><td style="padding:11px 0;border-bottom:1px solid #e5e9ed;text-align:right;color:#202b3d;font-weight:600">${safePackage}</td></tr>
            <tr><td style="padding:11px 0;border-bottom:1px solid #e5e9ed;color:#647183">Amount paid</td><td style="padding:11px 0;border-bottom:1px solid #e5e9ed;text-align:right;color:#202b3d;font-size:16px;font-weight:700">${safeAmount}</td></tr>
            <tr><td style="padding:11px 0;border-bottom:1px solid #e5e9ed;color:#647183">Payment method</td><td style="padding:11px 0;border-bottom:1px solid #e5e9ed;text-align:right;color:#202b3d">${safeProvider}</td></tr>
            <tr><td style="padding:11px 0;border-bottom:1px solid #e5e9ed;color:#647183">Order reference</td><td style="padding:11px 0;border-bottom:1px solid #e5e9ed;text-align:right;color:#202b3d">${safeOrderId}</td></tr>
            <tr><td style="padding:11px 0;border-bottom:1px solid #e5e9ed;color:#647183">Payment reference</td><td style="padding:11px 0;border-bottom:1px solid #e5e9ed;text-align:right;color:#202b3d">${safePaymentReference}</td></tr>
            ${safeDescription ? `<tr><td style="padding:11px 0;color:#647183">Description</td><td style="padding:11px 0;text-align:right;color:#202b3d">${safeDescription}</td></tr>` : ""}
          </table>

          <p style="margin:22px 0 0;padding:14px 16px;border:1px solid #e4e9ee;background:#f7f9fb;color:#586575;font-size:12px;line-height:1.6"><strong style="color:#263a52">Your receipt is attached.</strong> Please keep it for your records. This payment receipt is not a tax invoice.</p>
          <p style="margin:24px 0 0;color:#586575;font-size:13px;line-height:1.7">If you have any questions, reply to this email and our team will be happy to help.</p>
          <p style="margin:20px 0 0;color:#202b3d;font-size:13px;line-height:1.7">Warm regards,<br /><strong>Digital Wave Services</strong></p>
        </td>
      </tr>
      <tr>
        <td style="padding:17px 32px;border-top:1px solid #e5e9ed;background:#f7f9fb;color:#7b8795;font-size:11px;line-height:1.6">Digital Wave Services · Thank you for choosing us.</td>
      </tr>
    </table>
  </body>
</html>`;

  try {
    const pdf = await createPaymentReceiptPdf(receipt);
    const adminEmail = process.env.CONTACT_EMAIL_TO?.trim();
    const delivery = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `payment-receipt/${receipt.provider}/${receipt.orderId}`,
      },
      body: JSON.stringify({
        from,
        to: [receipt.email],
        ...(adminEmail && adminEmail.toLowerCase() !== receipt.email.toLowerCase() ? { bcc: [adminEmail] } : {}),
        reply_to: process.env.CONTACT_EMAIL_TO,
        subject: "Payment confirmed — your Digital Wave Services receipt",
        text,
        html,
        attachments: [{
          filename: `digital-wave-receipt-${receipt.orderId}.pdf`,
          content: Buffer.from(pdf).toString("base64"),
          content_type: "application/pdf",
        }],
      }),
    });

    if (!delivery.ok) {
      console.error("Payment receipt delivery failed", { status: delivery.status, provider: receipt.provider, orderId: receipt.orderId });
      return { sent: false, reason: "delivery_failed" };
    }

    return { sent: true };
  } catch (error) {
    console.error("Payment receipt PDF or email delivery failed", {
      error: error instanceof Error ? error.message : "Unknown network error",
      provider: receipt.provider,
      orderId: receipt.orderId,
    });
    return { sent: false, reason: "delivery_failed" };
  }
}
