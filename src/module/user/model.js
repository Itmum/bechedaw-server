import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";

export function getUserByIdFromDB(id) {
  return getDB().collection("users").findOne({ _id: new ObjectId(id) });
}

// All users, newest first. We take only the fields that the admin page needs.
export function getAllUsersFromDB() {
  return getDB()
    .collection("users")
    .find()
    .project({ name: 1, email: 1, role: 1, sellerStatus: 1, isBanned: 1 })
    .sort({ createdAt: -1 })
    .toArray();
}

// Works only for a seller that is still waiting
export function updatePendingSellerInDB(id, sellerStatus) {
  return getDB()
    .collection("users")
    .updateOne(
      { _id: new ObjectId(id), role: "seller", sellerStatus: "pending" },
      { $set: { sellerStatus, updatedAt: new Date() } },
    );
}

// An admin can never be blocked
export function blockUserInDB(id, isBanned) {
  return getDB()
    .collection("users")
    .updateOne({ _id: new ObjectId(id), role: { $ne: "admin" } }, { $set: { isBanned, updatedAt: new Date() } });
}
