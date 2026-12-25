import { ObjectId } from "mongodb";
import { getStripe } from "../../config/stripe.js";
import { getListingByIdFromDB } from "../listing/model.js";
import { getMyOrderFromDB, updateOrderInDB } from "../order/model.js";

// Makes the payment page of Stripe and gives back its address
export async function createCheckout(req, res) {
  const orderId = req.body?.orderId;
  if (!ObjectId.isValid(orderId)) {
    return res.status(400).json({ message: "This order id is not correct" });
  }

  const order = await getMyOrderFromDB(orderId, req.user._id);
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }
  if (order.status !== "pending" || order.paymentStatus !== "unpaid") {
    return res.status(400).json({ message: "This order cannot be paid" });
  }

  const stripe = getStripe();
  const successPage = `${process.env.CLIENT_URL}/payment/success`;

  // The buyer opened the payment page before. Never make a second one that can also be paid.
  if (order.sessionId) {
    const oldSession = await stripe.checkout.sessions.retrieve(order.sessionId);
    if (oldSession.status === "open") return res.json({ url: oldSession.url });
    if (oldSession.status === "complete") {
      return res.json({ url: `${successPage}?session_id=${oldSession.id}` });
    }
  }

  const listing = await getListingByIdFromDB(order.listingId);
  if (!listing) {
    return res.status(400).json({ message: "This product is not for sale anymore" });
  }
  if (listing.price !== order.amount) {
    return res.status(400).json({ message: "The price has changed. Please order again." });
  }

  const session = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      customer_email: req.user.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "bdt",
            unit_amount: order.amount * 100, // Stripe counts in poisha: 1 taka = 100 poisha
            product_data: { name: order.listingTitle },
          },
        },
      ],
      metadata: { orderId: String(order._id), userId: String(req.user._id) },
      success_url: `${successPage}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/payment/cancel`,
    },
    // Two fast clicks have the same key, so Stripe makes only one payment page
    { idempotencyKey: `${order._id}-${order.sessionId || "first"}` },
  );

  await updateOrderInDB(order._id, { sessionId: session.id });
  res.json({ url: session.url });
}
