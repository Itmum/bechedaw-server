import { ObjectId } from "mongodb";
import { getListingByIdFromDB, getListingsFromDB } from "./model.js";

export async function getListings(req, res) {
  const listings = await getListingsFromDB();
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
