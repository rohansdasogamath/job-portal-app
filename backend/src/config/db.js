import mongoose from "mongoose";
import { env } from "./env.js";

// We create indexes ourselves below, so that we can wait for them.
mongoose.set("autoIndex", false);
mongoose.set("autoCreate", false);

let connecting = null;

async function openConnection() {
  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 8000, // give up after 8 seconds instead of 30
    maxPoolSize: 5, // the free Atlas cluster has a limited number of connections
  });
  // The unique indexes must exist before we accept data.
  await Promise.all(Object.values(mongoose.models).map((model) => model.createIndexes()));
}

let ready = false;

// Safe to call on every request: it connects once and then reuses the connection.
export async function connectDB() {
  if (ready && mongoose.connection.readyState === 1) return;

  // If several requests arrive together, they all wait for the same attempt.
  connecting ??= openConnection()
    .then(() => {
      ready = true;
    })
    .finally(() => {
      connecting = null; // allows a new attempt if this one failed
    });
  await connecting;
}
