import { ObjectId } from "mongodb";
import { getStripe } from "../../config/stripe.js";
import { getListingByIdFromDB, sellListingInDB } from "../listing/model.js";
import { getMyOrderFromDB, updateOrderInDB } from "../order/model.js";
import { savePaymentInDB } from "./model.js";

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

// The success page sends the session id. We ask Stripe if it is really paid.
export async function checkPayment(req, res) {
  const stripe = getStripe();

  let session;
  try {
    session = await stripe.checkout.sessions.retrieve(String(req.body?.sessionId));
  } catch (error) {
    console.error("Stripe problem:", error.message);
    return res.status(400).json({ message: "We could not check this payment" });
  }

  if (session.metadata?.userId !== String(req.user._id)) {
    return res.status(403).json({ message: "This payment is not yours" });
  }
  if (session.status !== "complete" || session.payment_status !== "paid") {
    return res.status(400).json({ message: "This payment is not finished" });
  }

  const order = await getMyOrderFromDB(session.metadata.orderId, req.user._id);
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }
  if (session.currency !== "bdt" || session.amount_total !== order.amount * 100) {
    return res.status(400).json({ message: "The amount is not correct" });
  }

  // The buyer opened the success page again. Everything is already saved.
  if (order.paymentStatus !== "unpaid") {
    return res.json({ paymentStatus: order.paymentStatus, orderId: order._id });
  }

  // Two people can pay for the same product. Only the first one gets it.
  const isMine = await sellListingInDB(order.listingId, order._id);
  if (!isMine) {
    await stripe.refunds.create(
      { payment_intent: session.payment_intent },
      { idempotencyKey: `refund-${order._id}` }, // never refund two times
    );
  }
  const paymentStatus = isMine ? "paid" : "refunded";

  await savePaymentInDB({
    orderId: order._id,
    buyerId: order.buyerId,
    sellerId: order.sellerId,
    sessionId: session.id,
    transactionId: session.payment_intent, // Stripe gives every payment its own id
    amount: order.amount,
    currency: session.currency,
    method: "stripe",
    status: paymentStatus,
    gatewayResponse: { status: session.status, paymentStatus: session.payment_status },
    createdAt: new Date(),
  });

  // The order is last. If something fails before this line, the buyer can check again.
  await updateOrderInDB(order._id, { paymentStatus, status: isMine ? "confirmed" : "refunded" });

  res.json({ paymentStatus, orderId: order._id });
}
