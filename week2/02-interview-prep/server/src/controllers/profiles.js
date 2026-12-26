import { HttpError } from "@week2/shared/http";
import { requireId, requireOneOf, requireText, requireTextList } from "@week2/shared/validate";
import { AnswerReview } from "../models/AnswerReview.js";
import { InterviewProfile, LEVELS } from "../models/InterviewProfile.js";
import { PracticeSet } from "../models/PracticeSet.js";

export async function findProfile(profileId) {
  const profile = await InterviewProfile.findById(requireId(profileId, "Profile ID"));
  if (!profile) throw new HttpError(404, "Interview profile not found.");
  return profile;
}

export async function createProfile(req, res) {
  const body = req.body ?? {};
  const profile = await InterviewProfile.create({
    role: requireText(body.role, "Role", 120),
    experienceLevel: requireOneOf(body.experienceLevel, "Experience level", LEVELS),
    topics: requireTextList(body.topics, "Topics", { maxItems: 20, maxLength: 100 }),
  });
  res.status(201).json(profile);
}

export async function listProfiles(_req, res) {
  res.json(await InterviewProfile.find().sort({ createdAt: -1 }));
}

export async function listReviews(req, res) {
  const profile = await findProfile(req.params.id);
  res.json(await AnswerReview.find({ profileId: profile._id }).sort({ createdAt: -1 }));
}

export async function listPracticeSets(req, res) {
  const profile = await findProfile(req.params.id);
  res.json(await PracticeSet.find({ profileId: profile._id }).sort({ createdAt: -1 }));
}
