import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";

// Only the active categories, from A to Z
export function getCategoriesFromDB() {
  return getDB().collection("categories").find({ isActive: true }).sort({ name: 1 }).toArray();
}

export function getCategoryByIdFromDB(id) {
  return getDB().collection("categories").findOne({ _id: new ObjectId(id) });
}
