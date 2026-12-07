import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildHelpdeskSystemPrompt } from "../04-university-helpdesk/src/agent.js";
import { createApp } from "../04-university-helpdesk/src/app.js";
import { lookupUniversityInformation } from "../04-university-helpdesk/src/lookup.js";
import { createUniversityInfoTool } from "../04-university-helpdesk/src/tools.js";
import { postJson, withTestServer } from "./helpers.js";

describe("Assignment 04 — AI University Helpdesk Agent", () => {
  it("looks up all 6 topics with case, punctuation, and phrase alias normalization", () => {
    const attendance = lookupUniversityInformation("  ATTENDANCE ");
    assert.equal(attendance.found, true);
    assert.equal(attendance.topic, "attendance");
    assert.ok(attendance.information.includes("75%"));

    const examAlias = lookupUniversityInformation("end-term examinations?");
    assert.equal(examAlias.found, true);
    assert.equal(examAlias.topic, "examination");
    assert.ok(examAlias.information.includes("December 15"));

    const feeAlias = lookupUniversityInformation("fee_deadline");
    assert.equal(feeAlias.found, true);
    assert.equal(feeAlias.topic, "fees");
    assert.ok(feeAlias.information.includes("December 5"));

    const library = lookupUniversityInformation("library closing time");
    assert.equal(library.found, true);
    assert.ok(library.information.includes("8 AM to 10 PM"));

    const assignments = lookupUniversityInformation("assignment penalty");
    assert.equal(assignments.found, true);
    assert.ok(assignments.information.includes("10% per day"));

    const scholarship = lookupUniversityInformation("scholarship eligibility");
    assert.equal(scholarship.found, true);
    assert.ok(scholarship.information.includes("eligible to apply"));
  });

  it("returns structured not-found result for unknown topics like hostel Wi-Fi", () => {
    const unknown = lookupUniversityInformation("hostel wifi password");
    assert.equal(unknown.found, false);
    assert.ok(Array.isArray(unknown.availableTopics));
    assert.ok(unknown.availableTopics.includes("library"));
  });

  it("executes get_university_information custom tool with Zod validation and logs execution", async () => {
    const logs = [];
    const infoTool = createUniversityInfoTool((...args) => logs.push(args));

    const validRaw = await infoTool.invoke({ topic: "fees" });
    const valid = JSON.parse(validRaw);
    assert.equal(valid.found, true);
    assert.ok(valid.information.includes("December 5"));
    assert.ok(logs.length >= 2);

    const unknownRaw = await infoTool.invoke({ topic: "hostel wifi" });
    const unknown = JSON.parse(unknownRaw);
    assert.equal(unknown.found, false);

    // Invalid type and whitespace-only topic must fail Zod validation
    await assert.rejects(async () => {
      await infoTool.invoke({ topic: 12345 });
    });
    await assert.rejects(async () => {
      await infoTool.invoke({ topic: "   " });
    });
  });

  it("keeps ALL 6 policy values out of systemPrompt so the agent cannot bypass the tool", () => {
    const systemPrompt = buildHelpdeskSystemPrompt();
    assert.ok(systemPrompt.includes("get_university_information"));
    for (const forbidden of [
      "75%",
      "December 15",
      "December 5",
      "8 AM to 10 PM",
      "10%",
      "CGPA",
      "above 9",
    ]) {
      assert.ok(
        !systemPrompt.includes(forbidden),
        `systemPrompt must not hardcode policy fact: ${forbidden}`
      );
    }
  });

  it("serves POST /helpdesk/chat with HTTP 200, 400, and 502 handling", async () => {
    const app = createApp({
      answerQuestion: async (prompt) => {
        if (prompt === "FAIL") throw new Error("Simulated failure");
        return "The library is open from 8 AM to 10 PM, so you can enter at 9 PM.";
      },
    });

    await withTestServer(app, async (baseUrl) => {
      const ok = await postJson(baseUrl, "/helpdesk/chat", {
        prompt: "Can I enter the library at 9 PM?",
      });
      assert.equal(ok.status, 200);
      assert.ok(ok.body.response.includes("8 AM to 10 PM"));

      const bad = await postJson(baseUrl, "/helpdesk/chat", { prompt: "   " });
      assert.equal(bad.status, 400);

      const err = await postJson(baseUrl, "/helpdesk/chat", { prompt: "FAIL" });
      assert.equal(err.status, 502);
    });
  });
});
