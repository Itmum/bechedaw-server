import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";

// Only the active listings, newest first
export function getListingsFromDB() {
  return getDB().collection("listings").find({ status: "active" }).sort({ createdAt: -1 }).toArray();
}

// One listing. It must be active, so nobody can see a listing that is still waiting for the admin.
export function getListingByIdFromDB(id) {
  return getDB().collection("listings").findOne({ _id: new ObjectId(id), status: "active" });
}
