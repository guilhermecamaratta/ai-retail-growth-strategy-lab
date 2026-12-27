import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

const html = readFileSync("dist/index.html", "utf8");
const files = readdirSync("dist/assets").filter((name) => name.endsWith(".js"));
const script = files
  .map((name) => readFileSync(join("dist/assets", name), "utf8"))
  .join("\n");
assert.match(
  html.replaceAll("&#39;", "'"),
  /connect-src 'none'/,
  "Public demo must block browser API connections.",
);
for (const value of [
  "/api/status",
  "/api/agent",
  "api.openai.com",
  "OPENAI_API_KEY",
  "OPENAI_MODEL",
]) {
  assert.ok(
    !script.includes(value),
    `Unexpected server capability in public assets: ${value}`,
  );
}
assert.ok(
  !readdirSync("dist").some((name) =>
    ["server", "private-data", ".env", ".vercel"].includes(name),
  ),
);
console.log(
  `Public build verified: ${files.length} browser bundle(s), no API routes or server credential references.`,
);
