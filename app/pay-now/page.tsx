"use client";

import Link from "next/link";
import Image from "next/image";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import type { PaymentProvider } from "@/lib/payment-types";
import {
  calculatePpcManagementFee,
  checkoutPackages,
  formatPrice,
  getCheckoutPackage,
} from "@/lib/packages";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

type OrderResponse = {
  provider: "razorpay" | "stripe";
  orderId: string;
  amount: number;
  currency: string;
  keyId?: string;
  checkoutUrl?: string;
  message?: string;
};

type PaymentMethod = { id: PaymentProvider | "paypal"; enabled: boolean; detail: string };

export default function PayNowPage() {
  const [packageId, setPackageId] = useState<string>(checkoutPackages[0].id);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [monthlyAdBudget, setMonthlyAdBudget] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [receiptDownloadUrl, setReceiptDownloadUrl] = useState("");
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [paymentMethodsLoaded, setPaymentMethodsLoaded] = useState(false);
  const [paymentProvider, setPaymentProvider] = useState<PaymentProvider | "">("");
  const selected = getCheckoutPackage(packageId) ?? checkoutPackages[0];
  const isPpc = selected.category === "Google Ads / PPC";
  const selectedAmount = isPpc
    ? calculatePpcManagementFee(selected, Number(monthlyAdBudget))
    : selected.price;
  const parsedAdBudget = Number(monthlyAdBudget);
  const hasValidAdBudget = Number.isFinite(parsedAdBudget) && parsedAdBudget > 0;

  useEffect(() => () => {
    if (receiptDownloadUrl) URL.revokeObjectURL(receiptDownloadUrl);
  }, [receiptDownloadUrl]);

  const handleVerificationResponse = useCallback(async (response: Response) => {
    if (!response.ok) {
      const result = (await response.json()) as { message?: string };
      setReceiptDownloadUrl("");
      setStatus(result.message || "We could not verify this payment. Please contact us before trying again.");
      return;
    }

    const pdf = await response.blob();
    if (pdf.type !== "application/pdf") {
      throw new Error("Payment was verified, but the PDF receipt could not be prepared. Please contact our team.");
    }
    const downloadUrl = URL.createObjectURL(pdf);
    setReceiptDownloadUrl(downloadUrl);
    const downloadLink = document.createElement("a");
    downloadLink.href = downloadUrl;
    downloadLink.download = "digital-wave-services-payment-receipt.pdf";
    downloadLink.style.display = "none";
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    setStatus(response.headers.get("X-Receipt-Email-Sent") === "true"
      ? "Payment verified. Your PDF download should start; if it does not, use the button below. An email copy was submitted."
      : "Payment verified. Your PDF download should start; if it does not, use the button below. We could not confirm email delivery.");
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/payments/methods")
      .then((response) => {
        if (!response.ok) throw new Error("Payment methods are unavailable.");
        return response.json() as Promise<{ methods: PaymentMethod[] }>;
      })
      .then(({ methods }) => {
        if (!active) return;
        setPaymentMethods(methods);
        const firstEnabled = methods.find((method) => method.enabled && method.id !== "paypal");
        if (firstEnabled && firstEnabled.id !== "paypal") setPaymentProvider(firstEnabled.id);
        setPaymentMethodsLoaded(true);
      })
      .catch(() => {
        if (active) setPaymentMethodsLoaded(true);
      });
    const requested = new URLSearchParams(window.location.search).get("package");
    if (requested && getCheckoutPackage(requested)) setPackageId(requested);
    const params = new URLSearchParams(window.location.search);
    const stripeSessionId = params.get("stripe_session_id");
    if (stripeSessionId) {
      setStatus("Confirming your payment and preparing the receipt…");
      fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: "stripe", orderId: stripeSessionId }),
      })
        .then(handleVerificationResponse)
        .catch(() => setStatus("We could not verify this payment. Please contact us before trying again."));
    } else if (params.get("payment_cancelled") === "1") {
      setStatus("Checkout was cancelled. No payment confirmation was received.");
    }
    return () => { active = false; };
  }, [handleVerificationResponse]);

  async function loadScript(src: string) {
    if (document.querySelector(`script[src="${src}"]`)) return;
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("The secure checkout could not be loaded. Please try again."));
      document.body.appendChild(script);
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selectedAmount === undefined) {
      setStatus("Enter a valid monthly ad budget to calculate your PPC management fee.");
      return;
    }
    if (!paymentProvider) {
      setStatus("Choose an available payment method to continue.");
      return;
    }
    setBusy(true);
    setStatus("");
    setReceiptDownloadUrl("");
    try {
      const response = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageId,
          name,
          email,
          phone,
          description,
          provider: paymentProvider,
          ...(isPpc ? { monthlyAdBudget: Number(monthlyAdBudget) } : {}),
        }),
      });
      const result = (await response.json()) as OrderResponse;
      if (!response.ok) throw new Error(result.message || "Unable to start checkout.");

      if (result.provider === "stripe") {
        if (!result.checkoutUrl) throw new Error("Stripe did not return a secure checkout URL.");
        window.location.assign(result.checkoutUrl);
        return;
      } else if (result.provider === "razorpay") {
        if (!result.keyId) throw new Error("The payment provider response was incomplete.");
        await loadScript("https://checkout.razorpay.com/v1/checkout.js");
        if (!window.Razorpay) throw new Error("Secure checkout did not initialise. Please try again.");
        const checkout = new window.Razorpay({
          key: result.keyId,
          amount: result.amount,
          currency: result.currency,
          name: "Digital Wave Services",
          description: description.trim() || `${selected.category} ${selected.name} package`,
          order_id: result.orderId,
          prefill: { name, email, contact: phone },
          theme: { color: "#e7a085" },
          handler: async (payment: Record<string, string>) => {
            try {
              const verification = await fetch("/api/payments/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  provider: "razorpay",
                  orderId: result.orderId,
                  paymentId: payment.razorpay_payment_id,
                  signature: payment.razorpay_signature,
                }),
              });
              await handleVerificationResponse(verification);
            } catch {
              setStatus("We could not verify this payment. Please contact us before trying again.");
            }
          },
        });
        checkout.open();
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Something went wrong. Please try again.");
      setBusy(false);
      return;
    }
    setBusy(false);
  }

  return (
    <main className="pay-page">
      <header className="pay-header container"><Link className="wordmark" href="/"><BrandLogo /></Link><div className="pay-header-actions"><ThemeToggle /><Link className="back-link" href="/">← Back to studio</Link></div></header>
      <div className="pay-layout container">
        <section className="payment-intro" aria-labelledby="payment-intro-title">
          <span className="eyebrow">CLIENT PAYMENT PORTAL</span>
          <h1 id="payment-intro-title">Good work<br />starts <em>here.</em></h1>
          <p className="payment-intro-copy">Complete payment for your selected monthly service plan. Our team will be in touch to get your campaign moving.</p>
          <figure className="payment-illustration">
            <Image
              src="/payment-illustration.png"
              alt="Secure online payment on a phone, protected by a shield, with a bank card and contactless terminal"
              width={1183}
              height={800}
              priority
            />
          </figure>
          <div className="payment-includes">
            <span className="payment-includes-label">{selected.name} includes</span>
            <ul>{selected.features.slice(0, 3).map((feature) => <li key={feature}><Icon name="check" size={15} />{feature}</li>)}</ul>
          </div>
          <div className="payment-contact">
            <span>QUESTIONS ABOUT YOUR PAYMENT?</span>
            <a href="tel:+919910725743">Call 9910725743 <Icon name="arrowUpRight" size={15} /></a>
          </div>
        </section>
        <section className="payment-card" aria-labelledby="payment-card-title">
          <div className="payment-card-heading">
            <span className="eyebrow">SECURE CHECKOUT</span>
            <h2 id="payment-card-title">Payment details</h2>
            <span className="payment-heading-rule" />
          </div>
          <form className="payment-form" onSubmit={handleSubmit}>
            <section className="payment-order-summary" aria-labelledby="payment-order-summary-title">
              <div className="payment-order-summary-heading">
                <div>
                  <span className="payment-order-summary-eyebrow">REVIEW BEFORE PAYMENT</span>
                  <h3 id="payment-order-summary-title">Order summary</h3>
                </div>
                <span className="payment-order-summary-secure">Secure checkout</span>
              </div>
              <div className="payment-order-product">
                <span className="payment-order-category">{selected.category}</span>
                <strong>{selected.name}</strong>
                <ul>
                  {selected.features.slice(0, 3).map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
              </div>
              <dl className="payment-order-details">
                <div>
                  <dt>Billing</dt>
                  <dd>One-time payment · one month of service</dd>
                </div>
                {isPpc && (
                  <div>
                    <dt>Monthly ad budget</dt>
                    <dd>{hasValidAdBudget ? formatPrice(parsedAdBudget) : "Enter a valid budget"}</dd>
                  </div>
                )}
                {description.trim() && (
                  <div>
                    <dt>Project note</dt>
                    <dd>{description.trim()}</dd>
                  </div>
                )}
              </dl>
              <div className="payment-order-total">
                <span>{isPpc ? "Management fee due today" : "Total due today"}</span>
                <strong>{selectedAmount === undefined ? "—" : formatPrice(selectedAmount)}</strong>
              </div>
              <p className="payment-order-note">
                {isPpc
                  ? "Advertising spend is paid separately and is not included. Taxes may apply."
                  : `Taxes may apply. This payment does not auto-renew.${selected.category === "SEO" ? " SEO plans have a six-month minimum engagement." : ""}`}
              </p>
            </section>
            <label>Package
              <select value={packageId} onChange={(event) => setPackageId(event.target.value)}>
                {checkoutPackages.map((plan) => (
                  <option value={plan.id} key={plan.id}>
                    {plan.category} — {plan.name} — {plan.category === "Google Ads / PPC"
                      ? `${formatPrice(plan.minimumFee)} minimum + 12% of ad budget`
                      : `${formatPrice(plan.price)} / month`}
                  </option>
                ))}
              </select>
            </label>
            {isPpc && (
              <label>Monthly ad budget (USD)
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={monthlyAdBudget}
                  onChange={(event) => setMonthlyAdBudget(event.target.value)}
                  required
                  placeholder="e.g. 1,000"
                />
                <small className="amount-help">The management fee is the listed minimum or 12% of this budget, whichever is higher. Ad spend is not charged here.</small>
              </label>
            )}
            <label>Full name<input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required maxLength={100} placeholder="Your name" /></label>
            <label>Email address<input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" required maxLength={254} placeholder="you@company.com" /><small className="amount-help">Your receipt will be sent here after payment is verified.</small></label>
            <label>Phone number <span className="optional">(optional)</span><input value={phone} onChange={(event) => setPhone(event.target.value)} type="tel" autoComplete="tel" maxLength={20} placeholder="+ country code and number" /></label>
            <label>Description <span className="optional">(optional)</span><textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={200} placeholder="What should we know about your project?" rows={3} /></label>
            <section className="payment-method-selection" aria-label="Payment method">
              <span className="payment-method-label">4. PAYMENT METHOD</span>
              <div className="payment-method-list" role="radiogroup" aria-label="Choose a payment gateway">
                {paymentMethods.map((method) => {
                  const isSelected = method.id === paymentProvider;
                  const brand = method.id === "razorpay"
                    ? <Image className="razorpay-logo" src="/razorpay.svg" alt="" width={85} height={20} unoptimized />
                    : method.id === "paypal"
                      ? <Image className="paypal-logo" src="/paypal.svg" alt="" width={78} height={24} unoptimized />
                      : <span className="stripe-provider">Stripe</span>;
                  return method.enabled && method.id !== "paypal" ? (
                    <label className={`payment-method-choice${isSelected ? " is-selected" : ""}`} key={method.id}>
                      <input type="radio" name="paymentProvider" value={method.id} checked={isSelected} onChange={() => setPaymentProvider(method.id as PaymentProvider)} />
                      <span className="payment-method-copy"><strong>{method.id === "razorpay" ? "Razorpay" : "Stripe"}</strong></span>
                      <span className="payment-method-detail">{method.detail}</span>
                      <span className="payment-method-brand">{brand}</span>
                    </label>
                  ) : (
                    <div className="payment-method-choice is-disabled" key={method.id} aria-disabled="true">
                      <span className="payment-method-radio" aria-hidden="true" />
                      <span className="payment-method-copy"><strong>{method.id === "paypal" ? "PayPal" : method.id === "razorpay" ? "Razorpay" : "Stripe"}</strong></span>
                      <span className="payment-method-detail">{method.id === "paypal" ? "When activated" : "When activated"}</span>
                      <span className="payment-method-brand">{brand}</span>
                    </div>
                  );
                })}
                {!paymentMethodsLoaded && <p className="payment-method-empty" aria-live="polite">Loading available payment methods…</p>}
                {paymentMethodsLoaded && !paymentMethods.some((method) => method.enabled) && <p className="payment-method-empty" role="status">No payment methods are available right now. Please contact our team.</p>}
              </div>
            </section>
            <div className="payment-submit-total"><span>Total</span><strong>{selectedAmount === undefined ? "—" : formatPrice(selectedAmount)}</strong></div>
            <button className="button button-dark pay-submit" type="submit" disabled={busy || selectedAmount === undefined || !paymentMethodsLoaded || !paymentProvider}>{busy ? "Preparing secure checkout…" : <>Continue to Secure Payment <Icon name="arrow" size={17} /></>}</button>
            <p className="payment-assurance"><span aria-hidden="true">◈</span> Secure processing · Payment verification · Email receipt</p>
            <p className="pay-status" aria-live="polite">{status}</p>
            {receiptDownloadUrl && <a className="button button-dark pay-receipt-download" href={receiptDownloadUrl} download="digital-wave-services-payment-receipt.pdf">Download PDF receipt <Icon name="arrow" size={17} /></a>}
          </form>
          <div className="payment-provider-note"><span className="payment-lock" aria-hidden="true">⌑</span><p><strong>Secure payment processing</strong><br />Contact, package, and (for PPC) ad-budget details are sent to the configured provider to create your order. Card details stay with them; we never store card data.</p><span className="payment-provider-names"><Image className="razorpay-logo" src="/razorpay.svg" alt="Razorpay" width={95} height={20} unoptimized /><i aria-hidden="true">·</i><span className="stripe-provider">Stripe</span><i aria-hidden="true">·</i><span className="paypal-provider"><Image className="paypal-logo" src="/paypal.svg" alt="PayPal" width={80} height={25} unoptimized /><span className="paypal-coming-soon">Coming soon</span></span></span></div>
        </section>
      </div>
      <footer className="pay-footer">
        <div className="pay-footer-links">
          <Link href="/#contact">Questions? Get in touch</Link>
          <nav className="pay-footer-legal" aria-label="Legal information">
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/refund-policy">Refund Policy</Link>
            <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>
          </nav>
        </div>
        <span>Secure checkout · Digital Wave Services</span>
      </footer>
    </main>
  );
}
