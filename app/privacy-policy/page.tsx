import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "Privacy Policy | Digital Wave Services",
  description: "How Digital Wave Services collects, uses, and protects information shared through this website.",
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage
      title="Privacy Policy"
      summary="This policy explains what information we handle when you browse our website, contact us, use WaveGuide, or make a payment."
    >
      <section className="policy-section">
        <h2>1. Information we collect</h2>
        <ul>
          <li><strong>Enquiries:</strong> your name, email address, selected service, and project message when you request a quote or contact us.</li>
          <li><strong>Checkout:</strong> your name, email, optional phone number, selected package, optional project description, and (for PPC) the monthly ad budget. We also receive payment status and transaction references.</li>
          <li><strong>Chat:</strong> the message you send to WaveGuide and recent chat messages needed to answer your question. Chat history is held in the active page session and is not saved by this website as a chat account or history.</li>
          <li><strong>Technical information:</strong> our website hosting and security services may process request and device information, such as browser details and access logs, to operate and protect the website.</li>
        </ul>
      </section>

      <section className="policy-section">
        <h2>2. How we use information</h2>
        <p>We use information to respond to enquiries, prepare proposals, provide and support marketing services, create and verify payment orders, send payment receipts, answer website questions, protect the website, and meet legal or accounting obligations.</p>
      </section>

      <section className="policy-section">
        <h2>3. Service providers and sharing</h2>
        <p>We do not sell personal information. We share only the information needed with providers that help us operate the website and services, including:</p>
        <ul>
          <li><strong>Payment gateways:</strong> Razorpay, Cashfree, or Stripe, when enabled, to create orders and process payments. Checkout is hosted by the selected provider. Payment card and bank details are entered with the payment provider; Digital Wave Services does not store them.</li>
          <li><strong>Database hosting:</strong> Supabase stores submitted enquiries and the minimum order and payment-status details needed to manage payments and receipts.</li>
          <li><strong>Email delivery:</strong> Resend, when configured, to deliver enquiries and payment receipts.</li>
          <li><strong>AI chat:</strong> if we enable an AI provider, the message and recent chat context may be sent to the configured provider (OpenAI or Google Gemini) to generate a reply. Do not send sensitive or payment information to the chatbot.</li>
          <li><strong>Hosting, security, and legal requirements:</strong> providers may process technical data to keep the website available and secure. We may disclose information when required by law or to protect our rights and users.</li>
        </ul>
        <p>These providers process information under their own privacy terms. They may process it in countries other than your own.</p>
      </section>

      <section className="policy-section">
        <h2>4. Payments and receipts</h2>
        <p>Payments are handled by the selected payment gateway. We receive order and payment details needed to verify the transaction and, when email delivery is configured, send a payment receipt PDF to the email address provided at checkout. A payment receipt is not a tax invoice.</p>
      </section>

      <section className="policy-section">
        <h2>5. Cookies and local storage</h2>
        <p>This website saves your light or dark theme preference in your browser&apos;s local storage. The current website does not use advertising or analytics tracking cookies. If we add non-essential tracking technologies, we will update this policy and request consent where required.</p>
      </section>

      <section className="policy-section">
        <h2>6. Retention and security</h2>
        <p>Enquiries and payment-order records are stored in the website database hosted by Supabase. We retain them only as long as needed to respond, provide services, resolve disputes, and meet legal or accounting requirements. Chat history is not saved by this website as a chat account or history.</p>
        <p>We use reasonable safeguards to protect information, but no internet transmission or storage method can be guaranteed completely secure.</p>
      </section>

      <section className="policy-section">
        <h2>7. Your choices and requests</h2>
        <p>You may contact us to request access to, correction of, or deletion of personal information, subject to applicable law and records we must retain. Use the website contact form, email <a href="mailto:admin@digitalwaveservices.net">admin@digitalwaveservices.net</a>, or call <a href="tel:+919910725743">+91 99107 25743</a>.</p>
      </section>

      <section className="policy-section">
        <h2>8. Children and policy updates</h2>
        <p>This website and our services are intended for businesses and are not directed to children. We may update this policy as our services or legal obligations change. The latest version and revision date will appear on this page.</p>
      </section>

      <section className="policy-section">
        <h2>9. Contact</h2>
        <p>For privacy questions, contact Digital Wave Services through the website contact form, email <a href="mailto:admin@digitalwaveservices.net">admin@digitalwaveservices.net</a>, or phone <a href="tel:+919910725743">+91 99107 25743</a>.</p>
        <address>3rd Floor, Gali Number 3, Sector 44, Dadri Main Road, Noida, Gautambuddha Nagar, Uttar Pradesh 201303</address>
      </section>
    </PolicyPage>
  );
}
