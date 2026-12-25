import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";

export function getUserByIdFromDB(id) {
  return getDB().collection("users").findOne({ _id: new ObjectId(id) });
}
