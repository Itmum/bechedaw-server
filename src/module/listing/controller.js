import { ObjectId } from "mongodb";
import { getListingByIdFromDB, getListingsFromDB } from "./model.js";

// Example: /listings?search=iphone&category=THE_CATEGORY_ID
export async function getListings(req, res) {
  const search = String(req.query.search || "").trim();
  const { category } = req.query;

  if (category && !ObjectId.isValid(category)) {
    return res.status(400).json({ message: "This category id is not correct" });
  }

  const listings = await getListingsFromDB(search, category);
  res.json(listings);
}

export async function getListingById(req, res) {
  const { id } = req.params; // the last part of the address: /listings/THIS

  // A wrong id, for example "abc", would give an error in the database
  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ message: "This listing id is not correct" });
  }

  const listing = await getListingByIdFromDB(id);
  if (!listing) {
    return res.status(404).json({ message: "Listing not found" });
  }

  res.json(listing);
}
