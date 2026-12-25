import { getDB } from "../../config/db.js";

// One review for each order. It gives back false if this order already has a review.
export async function createReviewInDB(review) {
  const result = await getDB()
    .collection("reviews")
    .updateOne({ orderId: review.orderId }, { $setOnInsert: review }, { upsert: true });
  return result.upsertedCount === 1;
}
