import "dotenv/config"; // reads the .env file
import cors from "cors";
import express from "express";
import { db } from "./src/config/db.js";

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL })); // only our website can use this server from a browser
app.use(express.json()); // lets us read JSON data that the website sends

app.get("/", async (req, res) => {
  try {
    await db.command({ ping: 1 }); // say hello to the database and wait for its answer
    res.send("Bechedaw server is running. Database is connected.");
  } catch (error) {
    console.error("Database problem:", error.message);
    res.status(500).send("Bechedaw server is running. Database is NOT connected.");
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

export default app; // Vercel needs this line
