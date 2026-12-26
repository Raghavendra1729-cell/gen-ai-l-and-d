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

// Separate writes, not one atomic step. If the messages cannot both be saved, the half that was
// saved is removed again, so the question is not sent twice when the user tries again.
export async function saveTurn(conversationId, prompt, response) {
  await Conversation.updateOne(
    { _id: conversationId },
    // the title is set only when the conversation is new. Mongoose moves updatedAt every time.
    { $setOnInsert: { title: prompt.slice(0, TITLE_MAX_LENGTH) } },
    { upsert: true }
  );

  const turn = [
    new Message({ conversationId, role: "user", content: prompt }),
    new Message({ conversationId, role: "assistant", content: response }),
  ];
  try {
    await Message.insertMany(turn);
  } catch (error) {
    await Message.deleteMany({ _id: { $in: turn.map((message) => message._id) } });
    throw error;
  }
}

export async function listConversations() {
  const conversations = await Conversation.find().sort({ updatedAt: -1, _id: 1 }).lean();
  return conversations.map(({ _id, title, updatedAt }) => ({ id: _id, title, updatedAt }));
}

export async function conversationExists(conversationId) {
  return Boolean(await Conversation.exists({ _id: conversationId }));
}
