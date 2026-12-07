import { AVAILABLE_TOPICS, universityInformation } from "./data.js";

const TOPIC_ALIASES = Object.freeze({
  attendance: "attendance",
  "attendance policy": "attendance",
  "minimum attendance": "attendance",
  exam: "examination",
  exams: "examination",
  examination: "examination",
  examinations: "examination",
  "end term": "examination",
  "end term exam": "examination",
  "end term exams": "examination",
  "end term examination": "examination",
  "end term examinations": "examination",
  "exam dates": "examination",
  "exam schedule": "examination",
  fee: "fees",
  fees: "fees",
  "semester fee": "fees",
  "semester fees": "fees",
  "fee payment": "fees",
  "fee deadline": "fees",
  "fees deadline": "fees",
  "payment deadline": "fees",
  tuition: "fees",
  library: "library",
  "library hours": "library",
  "library timings": "library",
  "library closing time": "library",
  "library opening hours": "library",
  assignment: "assignments",
  assignments: "assignments",
  "late submission": "assignments",
  "late submissions": "assignments",
  "assignment penalty": "assignments",
  "late assignment": "assignments",
  "late assignments": "assignments",
  scholarship: "scholarship",
  scholarships: "scholarship",
  "merit scholarship": "scholarship",
  "scholarship eligibility": "scholarship",
});

/**
 * Normalizes a topic string (case, underscores/hyphens, punctuation, whitespace)
 * and retrieves matching university policy data deterministically.
 */
export function lookupUniversityInformation(topic) {
  if (typeof topic !== "string" || !topic.trim()) {
    return {
      found: false,
      requestedTopic: topic ?? "",
      availableTopics: [...AVAILABLE_TOPICS],
      message: "Topic must be a non-empty string.",
    };
  }

  const normalized = topic
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const canonicalTopic = TOPIC_ALIASES[normalized] ?? normalized;

  const match = universityInformation.find(
    (entry) => entry.topic.toLowerCase() === canonicalTopic
  );

  if (!match) {
    return {
      found: false,
      requestedTopic: topic.trim(),
      availableTopics: [...AVAILABLE_TOPICS],
      message: `No university information found for topic "${topic.trim()}".`,
    };
  }

  return {
    found: true,
    topic: match.topic,
    information: match.information,
  };
}
