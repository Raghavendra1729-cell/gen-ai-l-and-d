export function fakeModel(reply = "fake answer") {
  const model = {
    calls: [],
    reply,
    async generate(messages) {
      model.calls.push(messages);
      if (model.reply instanceof Error) throw model.reply;
      return model.reply;
    },
    // what the last call was sent, without the system prompt
    lastInput: () => model.calls.at(-1).slice(1).map((message) => message.content),
  };
  return model;
}

export async function listen(app) {
  const server = await new Promise((resolve) => {
    const listening = app.listen(0, "127.0.0.1", () => resolve(listening));
  });
  return {
    async request(method, path, body) {
      const response = await fetch(`http://127.0.0.1:${server.address().port}${path}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const text = await response.text();
      return { status: response.status, body: text ? JSON.parse(text) : null };
    },
    stop() {
      server.closeAllConnections();
      server.close();
    },
  };
}

export const badIds = ["", "a b", "a/b", "x".repeat(101), 5, null, undefined, { $ne: "" }];
