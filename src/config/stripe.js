import Stripe from "stripe";

// Docs: https://docs.stripe.com/api/checkout/sessions/create?lang=node
export function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}
