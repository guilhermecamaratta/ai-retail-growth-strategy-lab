import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

const html = readFileSync("dist/index.html", "utf8").replaceAll("&#39;", "'");
const listing = readdirSync("dist", { recursive: true }).map(String);
const scripts = listing.filter((name) => name.endsWith(".js"));
const code = scripts
  .map((name) => readFileSync(join("dist", name), "utf8"))
  .join("\n");
assert.ok(scripts.length > 0, "No browser bundle found.");
assert.match(
  html,
  /connect-src 'none'/,
  "The demo must block API connections.",
);
assert.ok(!html.includes("unsafe-inline"), "Inline styles must stay blocked.");
for (const value of [
  "/api/status",
  "/api/agent",
  "api.openai.com",
  "OPENAI_API_KEY",
  "OPENAI_MODEL",
  "sourceMappingURL",
])
  assert.ok(!code.includes(value), `Unexpected value in the bundle: ${value}`);
assert.ok(
  !listing.some((name) =>
    /(^|\/)(server|private-[^/]*|\.env[^/]*|\.git)(\/|$)|\.map$/.test(name),
  ),
  "Unexpected file in the public build.",
);
console.log(
  `Public build verified: ${listing.length} entries, ${scripts.length} bundle(s), no API routes, source maps or credential references.`,
);
