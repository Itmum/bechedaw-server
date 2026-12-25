import "dotenv/config"; // reads the .env file, so it must be the first line
import app from "./src/app.js";
import { connectDB } from "./src/config/db.js";

const port = process.env.PORT || 5000;

// On our computer: connect to the database first, then start the server.
// On Vercel we don't need this part, because Vercel starts the app itself.
if (process.env.NODE_ENV !== "production") {
  connectDB()
    .then(() => {
      app.listen(port, () => {
        console.log(`Server is running on http://localhost:${port}`);
      });
    })
    .catch((error) => {
      console.error("The server could not start:", error.message);
      process.exit(1);
    });
}

export default app;
