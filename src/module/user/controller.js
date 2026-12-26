import { ObjectId } from "mongodb";
import { getAllUsersFromDB, updatePendingSellerInDB } from "./model.js";

// verifyToken already found the user, so we only send it back
export function getMe(req, res) {
  const { _id, name, email, image, role } = req.user;
  res.json({ id: _id, name, email, image, role });
}

export async function getAllUsers(req, res) {
  const users = await getAllUsersFromDB();
  res.json(users);
}

// The admin approves or rejects a new seller
export async function updateSellerStatus(req, res) {
  const { id } = req.params;
  const status = req.body?.status;

  if (!ObjectId.isValid(id)) {
    return res.status(400).json({ message: "This user id is not correct" });
  }
  if (status !== "approved" && status !== "rejected") {
    return res.status(400).json({ message: "The status must be approved or rejected" });
  }

  const result = await updatePendingSellerInDB(id, status);
  if (result.matchedCount === 0) {
    return res.status(404).json({ message: "This seller is not waiting for approval" });
  }

  res.json({ message: `Seller ${status}` });
}
