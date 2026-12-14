import type { PaymentProvider } from "@/lib/payment-types";

export function getConfiguredPaymentProviders(): PaymentProvider[] {
  const configured = new Set(
    (process.env.PAYMENT_PROVIDER ?? "")
      .toLowerCase()
      .split(",")
      .map((provider) => provider.trim()),
  );
  const providers: PaymentProvider[] = [];
  const isConfigured = (value: string | undefined) => Boolean(value?.trim() && !/^(your_|example|placeholder)/i.test(value.trim()));
  const hasValidSiteUrl = () => {
    if (!isConfigured(process.env.SITE_URL)) return false;
    try {
      const siteUrl = new URL(process.env.SITE_URL!.trim());
      return siteUrl.protocol === "https:" || (process.env.NODE_ENV !== "production" && siteUrl.protocol === "http:" && ["localhost", "127.0.0.1"].includes(siteUrl.hostname));
    } catch {
      return false;
    }
  };

  if (configured.has("razorpay") && isConfigured(process.env.RAZORPAY_KEY_ID) && isConfigured(process.env.RAZORPAY_KEY_SECRET)) {
    providers.push("razorpay");
  }
  if (configured.has("stripe") && isConfigured(process.env.STRIPE_SECRET_KEY) && hasValidSiteUrl()) {
    providers.push("stripe");
  }
  return providers;
}

export function isPaymentProviderEnabled(provider: PaymentProvider) {
  return getConfiguredPaymentProviders().includes(provider);
}
