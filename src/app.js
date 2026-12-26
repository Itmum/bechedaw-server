import cors from "cors";
import express from "express";
import { databaseMiddleware } from "./middleware/databaseMiddleware.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import categoryRoutes from "./module/category/route.js";
import listingRoutes from "./module/listing/route.js";
import orderRoutes from "./module/order/route.js";
import paymentRoutes from "./module/payment/route.js";
import reviewRoutes from "./module/review/route.js";
import statsRoutes from "./module/stats/route.js";
import userRoutes from "./module/user/route.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL })); // only our website can use this server from a browser
app.use(express.json()); // lets us read JSON data that the website sends

app.get("/", (req, res) => {
  res.send("Bechedaw server is running");
});

// Every route below this line needs the database
app.use(databaseMiddleware);

app.use("/categories", categoryRoutes);
app.use("/listings", listingRoutes);
app.use("/orders", orderRoutes);
app.use("/payments", paymentRoutes);
app.use("/reviews", reviewRoutes);
app.use("/stats", statsRoutes);
app.use("/users", userRoutes);

// These two must stay at the end, after all routes
app.use(notFound);
app.use(errorHandler);

export default app;
