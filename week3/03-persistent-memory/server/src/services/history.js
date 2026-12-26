import { Conversation, TITLE_MAX_LENGTH } from "../models/Conversation.js";
import { Message } from "../models/Message.js";

// Gives plain { role, content } objects, which is exactly what the model takes.
// Two messages of one turn can have the same createdAt, so _id decides the order then.
export async function getHistory(conversationId) {
  const messages = await Message.find({ conversationId })
    .sort({ createdAt: 1, _id: 1 })
    .select("role content")
    .lean();
  return messages.map(({ role, content }) => ({ role, content }));
}

// Two separate writes, not one atomic step. If the second fails, the conversation exists
// without this turn, and the client gets a 500 and can send the question again.
export async function saveTurn(conversationId, prompt, response) {
  await Conversation.updateOne(
    { _id: conversationId },
    // the title is set only when the conversation is new. Mongoose moves updatedAt every time.
    { $setOnInsert: { title: prompt.slice(0, TITLE_MAX_LENGTH) } },
    { upsert: true }
  );
  await Message.insertMany([
    { conversationId, role: "user", content: prompt },
    { conversationId, role: "assistant", content: response },
  ]);
}

export async function listConversations() {
  const conversations = await Conversation.find().sort({ updatedAt: -1, _id: 1 }).lean();
  return conversations.map(({ _id, title, updatedAt }) => ({ id: _id, title, updatedAt }));
}

export async function conversationExists(conversationId) {
  return Boolean(await Conversation.exists({ _id: conversationId }));
}
