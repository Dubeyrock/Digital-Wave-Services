import Stripe from "stripe";

let stripeClient: Stripe | undefined;

export function getStripeClient() {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) return undefined;
  if (!stripeClient) stripeClient = new Stripe(secretKey);
  return stripeClient;
}
