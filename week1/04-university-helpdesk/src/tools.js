import { tool } from "langchain";
import { z } from "zod";
import { AVAILABLE_TOPICS } from "./data.js";
import { lookupUniversityInformation } from "./lookup.js";

export const universityInfoSchema = z.object({
  topic: z
    .string()
    .trim()
    .min(1, "topic must not be empty")
    .describe(
      `The university policy topic to retrieve. Known topics: ${AVAILABLE_TOPICS.join(", ")}.`
    ),
});

export function createUniversityInfoTool(logger = console.log) {
  return tool(
    async ({ topic }) => {
      logger("[04-university-helpdesk][TOOL] get_university_information called:", {
        topic,
      });

      const result = lookupUniversityInformation(topic);
      logger("[04-university-helpdesk][TOOL] get_university_information result:", result);

      return JSON.stringify(result);
    },
    {
      name: "get_university_information",
      description:
        "Retrieve official university policy information for a single topic " +
        `(${AVAILABLE_TOPICS.join(", ")}). Call this tool once per topic whenever a student asks about university policies, deadlines, timings, or eligibility.`,
      schema: universityInfoSchema,
    }
  );
}
