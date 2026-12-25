import { getDB } from "../../config/db.js";

// Only the active categories, from A to Z
export function getCategoriesFromDB() {
  return getDB().collection("categories").find({ isActive: true }).sort({ name: 1 }).toArray();
}
