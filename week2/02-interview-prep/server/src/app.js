import { attachErrorHandlers, createBaseApp } from "@week2/shared/http";
import { createPracticeSet, createReview } from "./controllers/practice.js";
import {
  createProfile,
  listPracticeSets,
  listProfiles,
  listReviews,
} from "./controllers/profiles.js";

export function createApp({ generate }) {
  const app = createBaseApp();

  app.get("/api/profiles", listProfiles);
  app.post("/api/profiles", createProfile);
  app.get("/api/profiles/:id/practice", listPracticeSets);
  app.get("/api/profiles/:id/reviews", listReviews);

  app.post("/api/practice/generate", createPracticeSet(generate));
  app.post("/api/practice/review", createReview(generate));

  attachErrorHandlers(app);
  return app;
}
