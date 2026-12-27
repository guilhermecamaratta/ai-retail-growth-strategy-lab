import { guide } from "./guided.js";

// Build-time switch. It is not a credential or a remote feature flag.
export const publicDemo =
  typeof __PUBLIC_DEMO__ !== "undefined" && __PUBLIC_DEMO__;

export async function fetchLiveStatus() {
  if (publicDemo) return false;
  try {
    const response = await fetch("/api/status");
    return Boolean((await response.json()).live);
  } catch {
    return false;
  }
}

export async function askAnalyst(question) {
  // The public build never reaches the network: the rules below run in the browser.
  if (publicDemo) return guide(question);
  const response = await fetch("/api/agent", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error);
  return body;
}
