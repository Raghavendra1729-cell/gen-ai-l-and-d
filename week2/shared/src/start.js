import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import mongoose from "mongoose";

const weekFolder = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export function loadEnv() {
  dotenv.config({ path: path.join(weekFolder, ".env"), quiet: true });
}

export async function connectDatabase(dbName) {
  const uri = process.env.MONGO_URI?.trim();
  if (!uri) throw new Error("Set MONGO_URI in week2/.env");

  // Without this, queries wait 10 seconds in a queue when MongoDB is down
  mongoose.set("bufferCommands", false);
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 });
  console.log(`MongoDB connected: ${dbName}`);
}

export async function startServer({ name, dbName, port, createApp }) {
  try {
    loadEnv();
    const app = createApp();
    await connectDatabase(dbName);
    // local classroom app with no login, so it only listens on this computer
    app.listen(port, "127.0.0.1", () => {
      console.log(`${name} API on http://localhost:${port}`);
    });
  } catch (error) {
    console.error(`${name} could not start: ${error.message.split("\n")[0]}`);
    process.exit(1);
  }
}
