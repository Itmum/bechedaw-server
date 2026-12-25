import { ObjectId } from "mongodb";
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

// One order, only if this person is the buyer
export function getMyOrderFromDB(id, buyerId) {
  return getDB()
    .collection("orders")
    .findOne({ _id: new ObjectId(id), buyerId });
}

// All orders of one buyer, newest first
export function getBuyerOrdersFromDB(buyerId) {
  return getDB().collection("orders").find({ buyerId }).sort({ createdAt: -1 }).toArray();
}

// The paid orders of one seller, newest first
export function getSellerOrdersFromDB(sellerId) {
  return getDB().collection("orders").find({ sellerId, paymentStatus: "paid" }).sort({ createdAt: -1 }).toArray();
}

// Changes the status only if every part of the filter is right
export function changeOrderStatusInDB(filter, status) {
  return getDB()
    .collection("orders")
    .updateOne(filter, { $set: { status, updatedAt: new Date() } });
}
