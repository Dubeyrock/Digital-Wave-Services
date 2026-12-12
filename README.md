# Digital Wave Services

A responsive digital agency website and full-stack starter built with Next.js App Router, React, and TypeScript. The workspace started empty, so this project establishes the stack from scratch.

## Run locally

1. Install Node.js 20.9 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add the credentials for the services you want to enable.
4. Run `npm run dev`, then open `http://localhost:3000`.

The marketing pages run without credentials. Enquiry storage and payment checkout require the Supabase project credentials; email notifications and payments also require their respective provider credentials.

## Project architecture

```text
app/
  layout.tsx                    Global metadata and styles
  page.tsx                      Homepage sections and pricing
  pay-now/page.tsx              Package selection and hosted checkout
  privacy-policy/page.tsx       Privacy and data-handling policy
  refund-policy/page.tsx         Refund and cancellation policy
  terms-and-conditions/page.tsx  Service and website terms
  api/
    admin/
      session/route.ts           Signed-cookie FAQ admin login/logout
      faqs/route.ts              Protected FAQ CRUD endpoints
    leads/route.ts              Validates enquiries; delivers via Resend
    chat/route.ts               Answers site FAQs; optional OpenAI/Gemini fallback
    chat/faqs/route.ts          Public, active chatbot quick suggestions
    payments/
    create-order/route.ts     Server-created Razorpay/Cashfree/Stripe orders
    verify/route.ts           Server-side payment verification and receipts
    stripe-webhook/route.ts   Signed Stripe payment confirmation and receipt email
lib/
  packages.ts                   Package catalogue and server-trusted prices/fees
  stripe.ts                     Server-only Stripe SDK client
  payment-types.ts              Shared provider types
  payment-receipt.ts            Verified payment receipt email delivery
  supabase-admin.ts             Server-only database client and payment persistence
components/
FaqAdminDashboard.tsx         Owner FAQ and quick-suggestion dashboard
GlobalSiteWidgets.tsx         Omits public chat/contact widgets in admin
  Chatbot.tsx                   WaveGuide FAQ and AI-ready chat widget
  ContactForm.tsx               Accessible enquiry form and status states
  Icon.tsx                      Shared inline SVG icon set
  Navbar.tsx                    Responsive, keyboard-friendly navigation
  PolicyPage.tsx                Shared legal-page layout
  QuickContactActions.tsx       Floating phone and WhatsApp links
  SocialIcons.tsx                Footer social platform icons (profile links pending)
public/
  razorpay.svg                  Razorpay checkout provider logo
  paypal.svg                    PayPal logo (checkout coming soon)
supabase/
  migrations/
    20261209000000_create_leads_and_payment_orders.sql
                                Private lead and payment-order tables
    20261212120000_add_stripe_to_payment_orders.sql
                                Adds Stripe as an allowed payment provider
  20261212000000_create_chatbot_faqs.sql
                              Private, owner-managed chatbot FAQs
```

### Request and payment flows

```mermaid
flowchart TD
  Visitor --> Home[Homepage]
  Home --> Services[Services and work]
  Home --> Pricing[Pricing packages]
  Home --> Contact[Contact form]
  Pricing --> Checkout[Pay Now page]
  Checkout --> CreateOrder[POST /api/payments/create-order]
  CreateOrder --> PriceCheck[Validate package against server catalogue]
  PriceCheck --> Fee[Calculate PPC fee from trusted minimum and ad budget]
  Fee --> Gateway{Configured provider}
  Gateway -->|Razorpay| RazorpayOrder[Razorpay Orders API]
  Gateway -->|Cashfree| CashfreeOrder[Cashfree Orders API]
  RazorpayOrder --> RazorpayCheckout[Hosted Razorpay Checkout]
  RazorpayCheckout --> Verify[POST /api/payments/verify]
  Verify --> HMAC[Server validates HMAC signature]
  CashfreeOrder --> CashfreeCheckout[Cashfree JS hosted checkout]
  CashfreeCheckout --> CashfreeReturn[Provider return URL]
  StripeOrder[Stripe Checkout Session] --> StripeCheckout[Stripe-hosted Checkout]
  StripeCheckout --> StripeWebhook[POST /api/payments/stripe-webhook]
  StripeWebhook --> VerifyStripe[Verify webhook signature, order, amount, and currency]
  VerifyStripe --> PaidDB
  StripeCheckout --> StripeReturn[Return to Pay Now with Checkout Session ID]
  StripeReturn --> StripeVerify[POST /api/payments/verify retrieves Session server-side]
  StripeVerify --> Receipt[PDF download and receipt email]
  Contact --> LeadAPI[POST /api/leads]
  LeadAPI --> Validate[Validate fields and honeypot]
  Validate --> LeadDB[(Supabase leads)]
  LeadDB --> Resend[Resend email notification]
  CreateOrder --> PendingDB[(Supabase payment_orders: pending)]
  HMAC --> PaidDB[(Supabase payment_orders: paid)]
  Admin[Owner at /admin/login] --> Login[POST /api/admin/session]
  Login --> Cookie[HttpOnly signed session cookie]
  Cookie --> Dashboard[/admin FAQ dashboard]
  Dashboard --> AdminAPI[Protected FAQ CRUD API]
  AdminAPI --> FaqDB[(Private Supabase chatbot_faqs)]
  FaqDB --> Suggestions[GET /api/chat/faqs]
  FaqDB --> Answers[Managed keyword matching in chat API]
```

### Payment security notes

- Select `razorpay`, `cashfree`, or `stripe` with `PAYMENT_PROVIDER`; keep all secret credentials in server-side environment variables.
- Prices are resolved from `lib/packages.ts` on the server. Client-provided amounts are never trusted.
- PPC checkout accepts the monthly advertising budget, but the server calculates the management fee as the greater of the plan minimum or 12% of the budget. The budget is stored with provider order metadata and the fee is recalculated during verification. Advertising spend is not charged by this checkout.
- The catalogue and checkout use USD. Enable and test international/USD acceptance with the selected provider before launch; account approval, available currencies, and settlement terms depend on the merchant account.
- Razorpay order creation and signature verification happen on the server. The browser receives only the public key ID and the hosted checkout order.
- Cashfree order creation uses server credentials and a unique idempotency key. Checkout is handed to Cashfree's hosted JS SDK.
- Stripe Checkout is hosted by Stripe. The server calculates the amount from the trusted package catalogue, creates a one-time Checkout Session, and returns only its hosted URL. A signed Stripe webhook verifies completed payments and sends the receipt; the return URL alone never proves payment.
- Stripe uses `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `SITE_URL`. Configure the webhook endpoint at `/api/payments/stripe-webhook` for `checkout.session.completed` and `checkout.session.async_payment_succeeded`; use the Stripe CLI to forward these events during local testing.
- After server-side payment verification, a PDF receipt with the purchased package and transaction details is emailed to the customer; the configured admin contact address receives a BCC copy. Resend's idempotency key prevents duplicate sends during its 24-hour retry window. Configure `RESEND_API_KEY` and verify the `RESEND_FROM_EMAIL` identity with Resend. The PDF is a payment receipt, not a tax invoice.
- Never collect or store card details on this site. Use HTTPS in production, verify provider webhooks server-side before fulfilling orders, persist order/payment state in a database, and configure rate limiting and monitoring before launch.
- Cashfree return pages query Cashfree's order API server-to-server to confirm `PAID` before displaying a successful verification state. The starter does not mark orders as fulfilled.
- Enquiries are stored in Supabase before email notification. Payment orders are recorded before checkout details are returned, then marked paid only after the provider confirms capture. If the database is unavailable, the site fails closed rather than accepting an unrecorded payment.
- Supabase credentials are used only by server-side API routes. Row Level Security is enabled with no public table policies; never expose or commit the service-role key.
- Use sandbox credentials and test successful, failed, and abandoned payments before switching to production.

### Supabase database setup

1. Create a Supabase project and open its SQL Editor.
2. Run `supabase/migrations/20261209000000_create_leads_and_payment_orders.sql` in the SQL Editor.
3. Run `supabase/migrations/20261212000000_create_chatbot_faqs.sql` in the SQL Editor to enable managed chatbot answers and suggestions. This migration can be rerun safely; existing seed questions are not duplicated.
4. Run `supabase/migrations/20261212120000_add_stripe_to_payment_orders.sql` to allow Stripe payment records.
5. In the Supabase project settings, copy the project URL and the `service_role` secret key into `.env.local` as `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Do not use a `NEXT_PUBLIC_` prefix, share the service-role key, or commit `.env.local`.
6. Restart the Next.js server. Contact enquiries, payment checkout, and FAQ administration require the database configuration; payment records are stored in USD minor units and do not contain card or bank details.

### Environment variables

See `.env.example`. `RESEND_FROM_EMAIL` must be a sender identity verified with Resend. Payment providers stay disabled until a provider and its credentials are configured. Set exactly one `PAYMENT_PROVIDER`; for Stripe configure `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and the canonical `SITE_URL` (HTTPS in production). `NEXT_PUBLIC_CASHFREE_ENV` must match `CASHFREE_ENV` (`sandbox` or `production`).

#### Stripe setup and testing

1. Confirm Stripe account eligibility and supported settlement/currency options for the business country before enabling checkout. Stripe currently lists India as Preview; contact Stripe Sales for access and current requirements: [Stripe global availability](https://stripe.com/in/global).
2. In Stripe test mode, set `PAYMENT_PROVIDER=stripe` and `STRIPE_SECRET_KEY` in `.env.local`. Set `SITE_URL=http://localhost:3000` for local work; use the production HTTPS origin after deployment.
3. Run `stripe listen --forward-to localhost:3000/api/payments/stripe-webhook`. Copy the temporary `whsec_...` signing secret printed by Stripe CLI into `STRIPE_WEBHOOK_SECRET`, then restart the app.
4. Complete a test checkout and verify that the signed webhook marks the Supabase order as paid, sends the email/PDF receipt, and that the return page offers the receipt download. Also test cancellation and webhook retry behavior.
5. In Stripe Workbench/Webhooks, register `https://your-domain/api/payments/stripe-webhook` and subscribe to `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Put the live secret key and live endpoint signing secret into the hosting environment, not source control.

The Pay Now Stripe flow uses one-time Checkout Sessions (`mode: "payment"`); it does not set up recurring subscriptions. Do not enable live checkout until the Stripe account is approved and the live webhook is verified.

### WaveGuide chatbot

The WaveGuide widget is available site-wide. Curated answers for services, packages, pricing, payments, and receipts work without AI credentials. To enable open-ended AI replies, set `CHATBOT_PROVIDER` to `openai` or `gemini` and provide the matching server-side API key; `CHATBOT_MODEL` can optionally override the default model. Never expose provider keys to the browser. When AI is enabled, the visitor's message and recent chat turns are sent to that provider; the widget warns visitors not to share sensitive information. Chat history is not persisted. Add production rate limiting and review privacy disclosures before enabling an AI provider.

#### Manage Q&A and quick questions

1. Apply the chatbot FAQ migration and configure `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as described above.
2. Set `FAQ_ADMIN_USERNAME`, `FAQ_ADMIN_PASSWORD`, and `FAQ_ADMIN_SESSION_SECRET` in `.env.local`. The password must be at least 16 characters; the session secret must contain at least 32 random bytes. Generate a secret locally with `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`. Never share or commit these values.
3. Restart the server and open `/admin/login`. Sign in with the configured username and password. The dashboard supports creating, editing, activating, pausing, reordering, and deleting up to 100 Q&A entries; active entries can answer matching chat questions, and active entries marked as suggestions appear as quick prompts.
4. Use the “Keywords or phrases” field to provide matching phrases separated by commas. Review saved answers whenever services or package prices change.

The admin session is an eight-hour, HttpOnly, SameSite=Strict signed cookie; admin pages and APIs are not indexed. FAQ records have Row Level Security enabled without public policies. The browser only receives the selected public quick-question text; FAQ answers and management operations remain server-side. Before public launch, configure edge/server rate limiting for `/api/admin/session`, use HTTPS, and keep the Supabase service-role key and admin credentials private.

## Pricing

The site displays SEO plans at $249, $399, $699, $899, and $1,199 per month; SMO plans at $149, $299, $499, and $999 per month; and PPC management at the greater of the listed $150/$300/$400 minimum or 12% of monthly ad spend. Advertising spend is separate. Suggested email marketing plans are $99, $199, and $538 per month; email platform and sending fees are separate.

The Pay Now checkout accepts SEO, SMO, email marketing, and Google Ads/PPC plans. Fixed-price plans charge one monthly fee as a one-time payment; PPC charges the calculated management fee only, with advertising spend billed separately. Checkout does not create automatic recurring subscriptions. SEO plans shown on the site have a six-month minimum engagement.

## Content before launch

Replace the illustrative case studies, example testimonial, and placeholder email/domain with verified business information. Confirm the suggested email-plan scope and rates, configure the production domain in `app/layout.tsx` metadata, and have the business owner or legal adviser review the starter Privacy, Refund & Cancellation, and Terms policies before publishing or submitting the site for payment-provider review.
"# Digital-Wave-Services" 
