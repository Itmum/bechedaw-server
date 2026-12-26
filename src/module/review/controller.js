import { ObjectId } from "mongodb";
import { getMyOrderFromDB, updateOrderInDB } from "../order/model.js";
import { createReviewInDB, getSellerReviewsFromDB } from "./model.js";

export async function createReview(req, res) {
  const orderId = req.body?.orderId;
  const rating = Number(req.body?.rating);
  const comment = String(req.body?.comment || "").trim();

  if (!ObjectId.isValid(orderId)) {
    return res.status(400).json({ message: "This order id is not correct" });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "The rating must be from 1 to 5" });
  }
  if (!comment || comment.length > 500) {
    return res.status(400).json({ message: "Please write a comment with 1 to 500 letters" });
  }

  const order = await getMyOrderFromDB(orderId, req.user._id);
  if (!order || order.status !== "delivered") {
    return res.status(400).json({ message: "You can review only an order that you received" });
  }

  const isNew = await createReviewInDB({
    orderId: order._id,
    reviewerId: req.user._id,
    sellerId: order.sellerId,
    listingId: order.listingId,
    rating,
    comment,
    createdAt: new Date(),
  });
  await updateOrderInDB(order._id, { isReviewed: true }); // the website hides the review button

  if (!isNew) {
    return res.status(400).json({ message: "You already reviewed this order" });
  }
  res.status(201).json({ message: "Thank you for your review" });
}

export async function getSellerReviews(req, res) {
  const { sellerId } = req.params;
  if (!ObjectId.isValid(sellerId)) {
    return res.status(400).json({ message: "This seller id is not correct" });
  }

  const reviews = await getSellerReviewsFromDB(new ObjectId(sellerId));
  res.json(reviews);
}
