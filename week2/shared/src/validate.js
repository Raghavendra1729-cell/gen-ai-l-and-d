import mongoose from "mongoose";
import { HttpError } from "./http.js";

export function requireId(value, label) {
  // isValid also says yes to any 12 character text, so I check for 24 hex characters
  if (typeof value !== "string" || !/^[a-f\d]{24}$/i.test(value)) {
    throw new HttpError(400, `${label} is not a valid ID.`);
  }
  return new mongoose.Types.ObjectId(value);
}

export function requireText(value, label, maxLength) {
  if (typeof value !== "string" || !value.trim()) {
    throw new HttpError(400, `${label} is required.`);
  }
  const text = value.trim();
  if (text.length > maxLength) {
    throw new HttpError(400, `${label} must be at most ${maxLength} characters.`);
  }
  return text;
}

export function requireTextList(value, label, { maxItems, maxLength }) {
  if (!Array.isArray(value) || value.length === 0) {
    throw new HttpError(400, `${label} must have at least one entry.`);
  }
  if (value.length > maxItems) {
    throw new HttpError(400, `${label} can have at most ${maxItems} entries.`);
  }
  return value.map((entry) => requireText(entry, `Each entry in ${label}`, maxLength));
}

export function requireOneOf(value, label, allowed) {
  if (!allowed.includes(value)) {
    throw new HttpError(400, `${label} must be one of: ${allowed.join(", ")}.`);
  }
  return value;
}
