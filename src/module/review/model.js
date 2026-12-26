import { getDB } from "../../config/db.js";

// One review for each order. It gives back false if this order already has a review.
export async function createReviewInDB(review) {
  const result = await getDB()
    .collection("reviews")
    .updateOne({ orderId: review.orderId }, { $setOnInsert: review }, { upsert: true });
  return result.upsertedCount === 1;
}

// All reviews of one seller. $lookup takes the name of the reviewer from the users collection.
export function getSellerReviewsFromDB(sellerId) {
  return getDB()
    .collection("reviews")
    .aggregate([
      { $match: { sellerId } },
      { $sort: { createdAt: -1 } },
      { $lookup: { from: "users", localField: "reviewerId", foreignField: "_id", as: "reviewer" } },
      // Everybody can see this, so we send only the name and never the email
      { $project: { rating: 1, comment: 1, createdAt: 1, reviewerName: { $first: "$reviewer.name" } } },
    ])
    .toArray();
}
