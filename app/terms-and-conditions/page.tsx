import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "Terms & Conditions | Digital Wave Services",
  description: "Terms for using the Digital Wave Services website and digital marketing services.",
};

export default function TermsAndConditionsPage() {
  return (
    <PolicyPage
      title="Terms & Conditions"
      summary="These terms cover use of this website and the digital marketing services offered by Digital Wave Services."
    >
      <section className="policy-section">
        <h2>1. Using this website</h2>
        <p>By using this website or requesting our services, you agree to these terms. If you do not agree, please do not use the website or submit an order. These terms apply together with our Privacy Policy and Refund &amp; Cancellation Policy.</p>
      </section>

      <section className="policy-section">
        <h2>2. Services and scope</h2>
        <p>Digital Wave Services offers search engine optimisation, social media marketing, Google Ads/PPC management, email marketing, website development, and related services. A package page is a summary, not a complete project specification. The scope, deliverables, schedule, fees, client responsibilities, and any minimum commitment will be confirmed in an accepted proposal or service agreement.</p>
      </section>

      <section className="policy-section">
        <h2>3. Pricing and payment</h2>
        <ul>
          <li>Prices on this website are displayed in USD and are before applicable taxes.</li>
          <li>Pay Now charges a one-time fee for one service period and does not automatically renew.</li>
          <li>SEO packages have a six-month minimum engagement; the accepted proposal or service agreement will state the applicable commitment and payment schedule.</li>
          <li>For PPC, the management fee is the listed minimum or 12% of the monthly advertising budget, whichever is higher. Advertising spend is separate and is not collected through our Pay Now checkout.</li>
          <li>Services begin after payment is confirmed and the information or access reasonably needed to start has been provided, unless the written proposal says otherwise.</li>
        </ul>
      </section>

      <section className="policy-section">
        <h2>4. Client responsibilities</h2>
        <p>You agree to provide accurate information, timely approvals, and lawful access to relevant accounts and materials. You are responsible for having permission to use content, images, customer lists, and other materials you provide. You must ensure that claims about your products or services comply with applicable laws and platform policies.</p>
        <p>For pharmacy, healthcare, or other regulated products, you are responsible for required professional, product, and advertising approvals. We may decline or pause work that appears unlawful, misleading, or inconsistent with a platform&apos;s rules.</p>
      </section>

      <section className="policy-section">
        <h2>5. Results and third-party platforms</h2>
        <p>We use reasonable professional efforts, but marketing outcomes depend on factors outside our control. We do not guarantee search rankings, traffic, leads, sales, return on ad spend, social engagement, email delivery, or approval of advertisements.</p>
        <p>Search engines, social networks, advertising platforms, and email providers may change their policies, algorithms, access, or pricing. Their services are subject to their own terms, and we are not responsible for their outages, decisions, or changes.</p>
      </section>

      <section className="policy-section">
        <h2>6. Content and intellectual property</h2>
        <p>You retain rights to materials you provide. Ownership or permitted use of campaign assets and other deliverables we create will be described in the accepted proposal or service agreement. Third-party tools, platforms, fonts, stock assets, and software remain subject to their respective licences.</p>
      </section>

      <section className="policy-section">
        <h2>7. Cancellation and refunds</h2>
        <p>Cancellation and refund requests are handled under our <a href="/refund-policy">Refund &amp; Cancellation Policy</a> and any applicable written service agreement. Please contact us promptly if a service is not being delivered as agreed.</p>
      </section>

      <section className="policy-section">
        <h2>8. Liability and changes</h2>
        <p>To the extent permitted by law, Digital Wave Services is not responsible for indirect losses or outcomes caused by third-party platforms, inaccurate client materials, or delays in client approvals. Nothing in these terms excludes liability or consumer rights that cannot be limited by law.</p>
        <p>We may update these terms as our services or legal requirements change. The latest version and revision date will be posted on this page. Any governing-law or dispute-resolution terms in an accepted written service agreement will also apply.</p>
      </section>

      <section className="policy-section">
        <h2>9. Contact</h2>
        <p>For questions about these terms, use the website contact form or call <a href="tel:+919910725743">+91 99107 25743</a>.</p>
        <address>3rd Floor, Gali Number 3, Sector 44, Dadri Main Road, Noida, Gautambuddha Nagar, Uttar Pradesh 201303</address>
      </section>
    </PolicyPage>
  );
}
