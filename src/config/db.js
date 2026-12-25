import { MongoClient } from "mongodb";

let database; // our database, after we are connected
let connecting; // the connection that is starting now

export async function connectDB() {
  if (database) return database; // already connected

  // Two requests can come at the same time. They share one connection.
  if (!connecting) {
    const client = new MongoClient(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000, // stop trying after 10 seconds
    });
    connecting = client.connect();
  }

  try {
    const client = await connecting;
    database = client.db(process.env.DB_NAME);
    return database;
  } catch (error) {
    connecting = undefined; // it failed, so the next request can try again
    throw error;
  }
}

// The models use this to get the connected database
export function getDB() {
  if (!database) throw new Error("Database is not connected");
  return database;
}
