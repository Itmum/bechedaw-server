import { ObjectId } from "mongodb";
import { getCategoryByIdFromDB } from "../category/model.js";
import {
  createListingInDB,
  deleteListingFromDB,
  getAllListingsFromDB,
  getListingByIdFromDB,
  getListingsFromDB,
  getSellerListingsFromDB,
  updatePendingListingInDB,
} from "./model.js";

const conditions = ["new", "like-new", "used", "refurbished"];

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

export async function createListing(req, res) {
  // We take only the fields we know. Everything else is ignored.
  const title = String(req.body?.title || "").trim();
  const location = String(req.body?.location || "").trim();
  const description = String(req.body?.description || "").trim();
  const image = String(req.body?.image || "");
  const condition = req.body?.condition;
  const categoryId = req.body?.categoryId;
  const price = Number(req.body?.price); // the form sends text, we save a number

  if (!title || !location || !description) {
    return res.status(400).json({ message: "Please fill in all fields" });
  }
  if (!Number.isInteger(price) || price < 100 || price > 999999) {
    return res.status(400).json({ message: "The price must be from 100 to 999,999 BDT" });
  }

  // Our upload always gives a link from ImgBB
  if (!image.startsWith("https://i.ibb.co/")) {
    return res.status(400).json({ message: "Please add a photo" });
  }
  if (!conditions.includes(condition)) {
    return res.status(400).json({ message: "Please choose a condition" });
  }
  if (!ObjectId.isValid(categoryId) || !(await getCategoryByIdFromDB(categoryId))) {
    return res.status(400).json({ message: "Please choose a category" });
  }

  const result = await createListingInDB({
    title,
    price,
    location,
    description,
    condition,
    categoryId: new ObjectId(categoryId),
    images: [image],
    sellerId: req.user._id, // from the login token, so nobody can add a product for another seller
    status: "pending", // the admin must approve it first
    isFeatured: false,
    views: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  res.status(201).json({ id: result.insertedId }); // 201 means "created"
}

export async function getAllListings(req, res) {
  const listings = await getAllListingsFromDB();
  res.json(listings);
}

// The admin approves ("active") or rejects ("rejected") a product
export async function updateListingStatus(req, res) {
  const { id } = req.params;
  const status = req.body?.status;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ message: "This listing id is not correct" });
  }
  if (status !== "active" && status !== "rejected") {
    return res.status(400).json({ message: "The status must be active or rejected" });
  }

  const result = await updatePendingListingInDB(id, status);
  if (result.matchedCount === 0) {
    return res.status(404).json({ message: "This product is not waiting for approval" });
  }

  res.json({ message: status === "active" ? "Product approved" : "Product rejected" });
}

export async function getMyListings(req, res) {
  const listings = await getSellerListingsFromDB(req.user._id);
  res.json(listings);
}

export async function deleteListing(req, res) {
  const { id } = req.params;
  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ message: "This listing id is not correct" });
  }

  const result = await deleteListingFromDB(id, req.user._id);
  if (result.deletedCount === 0) {
    return res.status(404).json({ message: "You cannot delete this product" });
  }

  res.json({ message: "Product deleted" });
}
