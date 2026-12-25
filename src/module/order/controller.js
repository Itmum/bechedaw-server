import { ObjectId } from "mongodb";
import { getListingByIdFromDB } from "../listing/model.js";
import {
  changeOrderStatusInDB,
  createOrderInDB,
  getBuyerOrdersFromDB,
  getSellerOrdersFromDB,
  getUnpaidOrderFromDB,
  updateOrderInDB,
} from "./model.js";

// The buyer sends the id of the product and the address
export async function createOrder(req, res) {
  const listingId = req.body?.listingId;
  const name = String(req.body?.name || "").trim();
  const phone = String(req.body?.phone || "").trim();
  const address = String(req.body?.address || "").trim();
  const city = String(req.body?.city || "").trim();

  if (!ObjectId.isValid(listingId)) {
    return res.status(400).json({ message: "This listing id is not correct" });
  }
  if (!name || !address || !city) {
    return res.status(400).json({ message: "Please fill in all fields" });
  }
  // 01 and then 9 numbers, for example 01712345678
  if (!/^01\d{9}$/.test(phone)) {
    return res.status(400).json({ message: "Please write a phone number like 01712345678" });
  }

  const listing = await getListingByIdFromDB(listingId);
  if (!listing) {
    return res.status(404).json({ message: "This product is not for sale" });
  }
  if (listing.sellerId.equals(req.user._id)) {
    return res.status(400).json({ message: "You cannot buy your own product" });
  }

  const shippingAddress = { name, phone, address, city };

  // The buyer came back to the same product: use the old order again
  const oldOrder = await getUnpaidOrderFromDB(req.user._id, listing._id, listing.price);
  if (oldOrder) {
    await updateOrderInDB(oldOrder._id, { shippingAddress });
    return res.json({ id: oldOrder._id });
  }

  const result = await createOrderInDB({
    buyerId: req.user._id,
    sellerId: listing.sellerId,
    listingId: listing._id,
    listingTitle: listing.title,
    listingImage: listing.images[0] || "",
    amount: listing.price, // the price from the database, never from the browser
    status: "pending",
    paymentStatus: "unpaid",
    shippingAddress,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  res.status(201).json({ id: result.insertedId });
}

export async function getMyOrders(req, res) {
  const orders = await getBuyerOrdersFromDB(req.user._id);
  res.json(orders);
}

export async function getMySales(req, res) {
  const orders = await getSellerOrdersFromDB(req.user._id);
  res.json(orders);
}

// The seller changes confirmed to shipped. Then the buyer changes shipped to delivered.
export async function updateOrderStatus(req, res) {
  const { id } = req.params;
  const status = req.body?.status;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ message: "This order id is not correct" });
  }

  const filter = { _id: new ObjectId(id) };
  if (status === "shipped") {
    filter.sellerId = req.user._id;
    filter.status = "confirmed";
  } else if (status === "delivered") {
    filter.buyerId = req.user._id;
    filter.status = "shipped";
  } else {
    return res.status(400).json({ message: "The status must be shipped or delivered" });
  }

  const result = await changeOrderStatusInDB(filter, status);
  if (result.matchedCount === 0) {
    return res.status(400).json({ message: "You cannot change this order now" });
  }

  res.json({ message: `Order is ${status}` });
}
