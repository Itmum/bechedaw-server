import { getDB } from "../../config/db.js";

export function createOrderInDB(order) {
  return getDB().collection("orders").insertOne(order);
}

// Looks for an order that this buyer started before but did not pay
export function getUnpaidOrderFromDB(buyerId, listingId, amount) {
  return getDB()
    .collection("orders")
    .findOne({ buyerId, listingId, amount, status: "pending", paymentStatus: "unpaid" });
}

export function updateOrderInDB(id, changes) {
  return getDB()
    .collection("orders")
    .updateOne({ _id: id }, { $set: { ...changes, updatedAt: new Date() } });
}
