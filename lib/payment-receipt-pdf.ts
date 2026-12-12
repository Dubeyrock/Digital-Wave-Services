import { PageSizes, PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import type { PaymentReceipt } from "./payment-receipt";
import { formatPrice } from "./packages";

function fontSafeText(value: string, font: PDFFont) {
  return Array.from(value).map((character) => {
    try {
      font.encodeText(character);
      return character;
    } catch {
      return "?";
    }
  }).join("");
}

function wrapText(value: string, font: PDFFont, size: number, maxWidth: number) {
  const words = value.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      line = candidate;
      continue;
    }

    if (line) lines.push(line);
    line = "";
    for (const character of word) {
      const next = line + character;
      if (line && font.widthOfTextAtSize(next, size) > maxWidth) {
        lines.push(line);
        line = character;
      } else {
        line = next;
      }
    }
  }

  if (line) lines.push(line);
  return lines;
}

export async function createPaymentReceiptPdf(receipt: PaymentReceipt) {
  const document = await PDFDocument.create();
  const page = document.addPage(PageSizes.A4);
  const regular = await document.embedFont(StandardFonts.Helvetica);
  const bold = await document.embedFont(StandardFonts.HelveticaBold);
  const { width, height } = page.getSize();
  const left = 54;
  const right = width - left;
  const contentWidth = right - left;
  const ink = rgb(0.11, 0.16, 0.23);
  const muted = rgb(0.39, 0.44, 0.51);
  const lineColor = rgb(0.87, 0.89, 0.91);
  const drawText = (text: string, x: number, y: number, font: PDFFont, size: number, color = ink) => {
    page.drawText(fontSafeText(text, font), { x, y, font, size, color });
  };
  const drawWrapped = (text: string, x: number, y: number, maxWidth: number, font: PDFFont, size: number, color = ink) => {
    const lines = wrapText(fontSafeText(text, font), font, size, maxWidth);
    lines.forEach((line, index) => drawText(line, x, y - index * (size + 5), font, size, color));
    return y - lines.length * (size + 5);
  };
  const drawRule = (y: number) => page.drawLine({
    start: { x: left, y },
    end: { x: right, y },
    thickness: 1,
    color: lineColor,
  });

  drawText("DIGITAL WAVE SERVICES", left, height - 62, bold, 11, muted);
  drawText("PAYMENT RECEIPT", left, height - 112, bold, 23);
  const paidLabel = "PAID";
  page.drawText(paidLabel, {
    x: right - bold.widthOfTextAtSize(paidLabel, 10),
    y: height - 108,
    font: bold,
    size: 10,
    color: rgb(0.12, 0.48, 0.34),
  });
  drawRule(height - 135);

  let y = height - 166;
  const drawField = (label: string, value: string) => {
    drawText(label.toUpperCase(), left, y, bold, 8, muted);
    y -= 18;
    y = drawWrapped(value, left, y, contentWidth, regular, 11);
    y -= 13;
  };

  drawField("Customer", receipt.customerName?.trim() || "Customer");
  drawField("Email", receipt.email);
  drawField("Purchased service/package", receipt.packageName);

  drawText("DESCRIPTION", left, y, bold, 8, muted);
  drawText("AMOUNT", right - bold.widthOfTextAtSize("AMOUNT", 8), y, bold, 8, muted);
  y -= 15;
  drawRule(y);
  y -= 24;
  y = drawWrapped(receipt.description?.trim() || receipt.packageName, left, y, contentWidth - 120, regular, 10);
  drawText(formatPrice(receipt.amount), right - bold.widthOfTextAtSize(formatPrice(receipt.amount), 12), y + 5, bold, 12);
  y -= 16;
  if (receipt.packageFeatures?.length) {
    y -= 8;
    drawText("PACKAGE INCLUDES", left, y, bold, 8, muted);
    y -= 17;
    for (const feature of receipt.packageFeatures) {
      const lines = wrapText(fontSafeText(feature, regular), regular, 9, contentWidth - 12);
      lines.forEach((line, index) => drawText(`- ${line}`, left + 6, y - index * 13, regular, 9, muted));
      y -= lines.length * 13 + 3;
    }
  }
  drawRule(y);
  y -= 28;

  drawText("TOTAL PAID", left, y, bold, 10, muted);
  const amount = formatPrice(receipt.amount);
  drawText(amount, right - bold.widthOfTextAtSize(amount, 16), y - 2, bold, 16);
  y -= 45;

  const providerName = receipt.provider === "razorpay"
    ? "Razorpay"
    : receipt.provider === "cashfree"
      ? "Cashfree"
      : "Stripe";
  drawField("Payment provider", providerName);
  drawField("Order reference", receipt.orderId);
  drawField("Payment reference", receipt.paymentReference);
  drawField("Receipt date (UTC)", new Date().toISOString().slice(0, 10));

  drawRule(92);
  drawWrapped(
    "Payment successfully received. This receipt confirms payment only and is not a tax invoice.",
    left,
    70,
    contentWidth,
    regular,
    9,
    muted,
  );

  return document.save();
}
