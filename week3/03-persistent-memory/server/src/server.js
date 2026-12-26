import mongoose from "mongoose";
import { loadEnv } from "@week3/shared/env";
import { createChatModel } from "@week3/shared/llm";
import { createApp } from "./app.js";

const PORT = 4203;

loadEnv();

try {
  const uri = process.env.MONGO_URI?.trim();
  if (!uri) throw new Error("Set MONGO_URI in week3/.env");

  const app = createApp({ generate: createChatModel() });
  // without this, queries wait 10 seconds in a queue when MongoDB is down
  mongoose.set("bufferCommands", false);
  await mongoose.connect(uri, { dbName: "week3_chat", serverSelectionTimeoutMS: 5000 });

  // no login in this app, so it only listens on this computer
  app.listen(PORT, "127.0.0.1", () => {
    console.log(`Chat API on http://localhost:${PORT} (history in MongoDB)`);
  });
} catch (error) {
  console.error(error.message.split("\n")[0]);
  process.exit(1);
}
