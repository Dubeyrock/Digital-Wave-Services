import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy | Digital Wave Services",
  description: "Refund and cancellation terms for Digital Wave Services marketing packages and projects.",
};

export default function RefundPolicyPage() {
  return (
    <PolicyPage
      title="Refund & Cancellation Policy"
      summary="This policy explains how to request a cancellation or refund for Digital Wave Services packages and projects."
    >
      <section className="policy-section">
        <h2>1. Package payments</h2>
        <p>Payments made through Pay Now are one-time payments for the selected service period and do not automatically renew. A new service period requires a separately agreed payment. Taxes, where applicable, are additional.</p>
        <p>SEO packages have a six-month minimum engagement. A single Pay Now transaction covers one month only; any minimum-term commitment and payment schedule will be set out in the accepted proposal or service agreement.</p>
      </section>

      <section className="policy-section">
        <h2>2. Requesting cancellation or a refund</h2>
        <p>Contact us as soon as possible through the website contact form or by calling <a href="tel:+919910725743">+91 99107 25743</a>. Include your name, package or project, payment order reference, and reason for the request.</p>
        <p>We review requests against the agreed scope, work already completed, the stage of the service, and applicable law. Before work begins, we may consider a refund of unused agency fees. Once work has started, fees for completed or in-progress work are generally not refundable, except where required by law or where a paid service was not delivered as agreed.</p>
      </section>

      <section className="policy-section">
        <h2>3. Advertising spend and third-party charges</h2>
        <p>For Google Ads/PPC, the Pay Now charge is the management fee only. Advertising spend is paid separately to the advertising platform and is not collected by Digital Wave Services. Platform spend, email platform charges, and other third-party fees are governed by the relevant provider&apos;s refund terms and are not refundable by us.</p>
      </section>

      <section className="policy-section">
        <h2>4. Duplicate or incorrect payments</h2>
        <p>If you believe you were charged twice or for the wrong package, contact us with the payment reference. We will check the gateway record and, if a refund is approved, submit it to the original payment method. The time for funds to appear depends on the payment provider and your bank.</p>
      </section>

      <section className="policy-section">
        <h2>5. Consumer rights</h2>
        <p>Nothing in this policy limits rights or remedies that cannot be excluded under applicable law. Where an accepted written service agreement provides more specific cancellation or refund terms, those terms apply alongside any mandatory legal rights.</p>
      </section>

      <section className="policy-section">
        <h2>6. Contact</h2>
        <p>For cancellation or refund requests, use the website contact form or call <a href="tel:+919910725743">+91 99107 25743</a>.</p>
        <address>3rd Floor, Gali Number 3, Sector 44, Dadri Main Road, Noida, Gautambuddha Nagar, Uttar Pradesh 201303</address>
      </section>
    </PolicyPage>
  );
}
