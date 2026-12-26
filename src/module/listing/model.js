import { ObjectId } from "mongodb";
import { getDB } from "../../config/db.js";

// Only the active listings, newest first
export function getListingsFromDB(search, categoryId) {
  const query = { status: "active" };

  if (search) {
    // RegExp.escape makes signs like ( or * normal text. "i" means big and small letters are the same.
    const words = { $regex: RegExp.escape(search), $options: "i" };
    query.$or = [{ title: words }, { description: words }]; // in the title OR in the description
  }

  if (categoryId) {
    query.categoryId = new ObjectId(categoryId);
  }

  return getDB().collection("listings").find(query).sort({ createdAt: -1 }).toArray();
}

// One listing. It must be active, so nobody can see a listing that is still waiting for the admin.
export function getListingByIdFromDB(id) {
  return getDB().collection("listings").findOne({ _id: new ObjectId(id), status: "active" });
}

export function createListingInDB(listing) {
  return getDB().collection("listings").insertOne(listing);
}

// All listings with every status, for the admin
export function getAllListingsFromDB() {
  return getDB().collection("listings").find().sort({ createdAt: -1 }).toArray();
}

// Changes the status, but only if the product is still waiting
export function updatePendingListingInDB(id, status) {
  return getDB()
    .collection("listings")
    .updateOne({ _id: new ObjectId(id), status: "pending" }, { $set: { status, updatedAt: new Date() } });
}

// Marks the product as sold. Gives back false if another order already has it.
export async function sellListingInDB(id, orderId) {
  const result = await getDB()
    .collection("listings")
    .updateOne(
      { _id: id, $or: [{ status: "active" }, { soldOrderId: orderId }] },
      { $set: { status: "sold", soldOrderId: orderId, updatedAt: new Date() } },
    );
  return result.matchedCount === 1;
}

// All products of one seller, with every status
export function getSellerListingsFromDB(sellerId) {
  return getDB().collection("listings").find({ sellerId }).sort({ createdAt: -1 }).toArray();
}

// A sold product stays, because the order needs it
export function deleteListingFromDB(id, sellerId) {
  return getDB()
    .collection("listings")
    .deleteOne({ _id: new ObjectId(id), sellerId, status: { $ne: "sold" } });
}

// The filter has the seller id, so a seller can change only their own products
export function updateListingInDB(id, sellerId, changes) {
  return getDB()
    .collection("listings")
    .updateOne(
      { _id: new ObjectId(id), sellerId, status: { $ne: "sold" } },
      { $set: { ...changes, updatedAt: new Date() } },
    );
}
