import "dotenv/config"; // reads the .env file
import cors from "cors";
import express from "express";

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL })); // only our website can use this server from a browser
app.use(express.json()); // lets us read JSON data that the website sends

app.get("/", (req, res) => {
  res.send("Bechedaw server is running");
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

export default app; // Vercel needs this line
