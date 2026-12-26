import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

// A real MongoDB for each test file, and a fake model. No API key is needed.
export async function startTestApp(createApp) {
  const mongo = await MongoMemoryServer.create();
  mongoose.set("bufferCommands", false);
  await mongoose.connect(mongo.getUri());
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));

  const model = {
    calls: [],
    reply: "fake answer",
    async generate(prompts) {
      model.calls.push(prompts);
      if (model.reply instanceof Error) throw model.reply;
      return typeof model.reply === "function" ? model.reply(prompts) : model.reply;
    },
  };

  const app = createApp({ generate: model.generate });
  const server = await new Promise((resolve) => {
    const listening = app.listen(0, "127.0.0.1", () => resolve(listening));
  });
  const base = `http://127.0.0.1:${server.address().port}`;

  async function request(method, path, body) {
    const response = await fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await response.text();
    return { status: response.status, body: text ? JSON.parse(text) : null };
  }

  return {
    model,
    request,
    async reset(reply = "fake answer") {
      model.calls.length = 0;
      model.reply = reply;
      await Promise.all(Object.values(mongoose.models).map((item) => item.deleteMany({})));
    },
    disconnectDatabase: () => mongoose.disconnect(),
    async stop() {
      server.closeAllConnections();
      server.close();
      await mongoose.disconnect();
      await mongo.stop();
    },
  };
}

export const UNKNOWN_ID = "64b000000000000000000000";
