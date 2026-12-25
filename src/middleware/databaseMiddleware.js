import { connectDB } from "../config/db.js";

// Runs before the routes and makes sure the database is connected
export async function databaseMiddleware(req, res, next) {
  try {
    await connectDB();
  } catch (error) {
    console.error("Database problem:", error.message);
    return res.status(500).json({ message: "Database connection failed" });
  }
  next(); // go to the route
}
