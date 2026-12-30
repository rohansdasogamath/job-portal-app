// Starts the API on your computer. Vercel does not use this file.
import "dotenv/config"; // must be first: loads .env into process.env
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

try {
  void env.jwtSecret; // stops here with a clear message if it is missing
  await connectDB();
  app.listen(env.port, () => console.log(`API ready: http://localhost:${env.port}/api/v1/health`));
} catch (err) {
  console.error("Could not start:", err.message);
  process.exit(1);
}
