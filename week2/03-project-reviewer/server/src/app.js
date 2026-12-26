import { attachErrorHandlers, createBaseApp } from "@week2/shared/http";
import { approveReview, createReview, listReviews } from "./controllers/reviews.js";
import {
  createRubric,
  createSubmission,
  listRubrics,
  listSubmissions,
} from "./controllers/submissions.js";

export function createApp({ generate }) {
  const app = createBaseApp();

  app.get("/api/rubrics", listRubrics);
  app.post("/api/rubrics", createRubric);

  app.get("/api/submissions", listSubmissions);
  app.post("/api/submissions", createSubmission);
  app.get("/api/submissions/:id/reviews", listReviews);
  app.post("/api/submissions/:id/reviews", createReview(generate));

  app.patch("/api/reviews/:id/approve", approveReview);

  attachErrorHandlers(app);
  return app;
}
