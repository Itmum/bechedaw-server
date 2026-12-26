import { getDB } from "../../config/db.js";

export function countUsersInDB() {
  return getDB().collection("users").countDocuments();
}

export function countActiveListingsInDB() {
  return getDB().collection("listings").countDocuments({ status: "active" });
}

// Counts the paid orders and adds their amounts
export async function getSalesFromDB() {
  const [sales] = await getDB()
    .collection("orders")
    .aggregate([
      { $match: { paymentStatus: "paid" } },
      { $group: { _id: null, orders: { $sum: 1 }, money: { $sum: "$amount" } } },
    ])
    .toArray();

  return sales || { orders: 0, money: 0 }; // no paid orders yet
}

// How many active products are in every category?
export function getCategoryCountsFromDB() {
  return getDB()
    .collection("listings")
    .aggregate([
      { $match: { status: "active" } },
      { $group: { _id: "$categoryId", products: { $sum: 1 } } },
      { $lookup: { from: "categories", localField: "_id", foreignField: "_id", as: "category" } },
      { $unwind: "$category" }, // makes one object from the list with one category
      { $project: { _id: 0, name: "$category.name", products: 1 } },
      { $sort: { products: -1 } },
    ])
    .toArray();
}
