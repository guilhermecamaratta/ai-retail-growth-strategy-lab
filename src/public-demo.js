import { guidedAnswer } from "./domain.js";

// Build-time switch, not a credential or a remotely configurable feature flag.
export const publicDemo =
  typeof __PUBLIC_DEMO__ !== "undefined" && __PUBLIC_DEMO__;

export function publicDemoAnswer(question) {
  if (
    typeof question !== "string" ||
    question.trim().length < 4 ||
    question.length > 1200
  ) {
    throw new Error("Ask a study question of 4–1,200 characters.");
  }
  // This path never imports the server agent, reads credentials or calls a provider.
  return guidedAnswer(question.trim());
}
