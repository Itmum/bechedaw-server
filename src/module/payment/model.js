import { getDB } from "../../config/db.js";

// Saves the payment only one time for each order.
// "upsert" means: if there is no payment for this order, make a new one.
export function savePaymentInDB(payment) {
  return getDB()
    .collection("payments")
    .updateOne({ orderId: payment.orderId }, { $setOnInsert: payment }, { upsert: true });
}
