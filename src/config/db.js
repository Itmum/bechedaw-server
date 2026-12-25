import { MongoClient } from "mongodb";

// The address and the name of our database come from the .env file
const client = new MongoClient(process.env.MONGODB_URI, {
  serverSelectionTimeoutMS: 10000, // stop trying after 10 seconds
});

export const db = client.db(process.env.DB_NAME);
