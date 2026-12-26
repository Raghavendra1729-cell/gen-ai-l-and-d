import assert from "node:assert/strict";
import { test } from "node:test";
import { askModel, readReply } from "../shared/src/llm.js";

const reply = (finish_reason) => ({ text: "A closure is", response_metadata: { finish_reason } });

test("a finished answer is used", () => {
  assert.equal(readReply(reply("STOP")), "A closure is");
});

test("an answer that was cut off or blocked becomes a 502", async () => {
  for (const reason of ["MAX_TOKENS", "SAFETY"]) {
    await assert.rejects(askModel(async () => readReply(reply(reason)), {}), { status: 502 });
  }
});
