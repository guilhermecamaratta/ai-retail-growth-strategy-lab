import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0")
  .filter(Boolean);
const secrets = [
  /AIza[0-9A-Za-z_-]{30,}/,
  /gh[pousr]_[A-Za-z0-9_]{30,}/,
  /github_pat_[A-Za-z0-9_]{30,}/,
  /sk-(?:proj-|ant-)?[A-Za-z0-9_-]{30,}/,
  /AKIA[0-9A-Z]{16}/,
  /xox[abprs]-[A-Za-z0-9-]{20,}/,
  /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/,
  /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+/,
  /[a-z][a-z0-9+.-]*:\/\/[^\s:/@"'`]+:[^\s:/@"'`]+@/i,
];
const forbiddenFile =
  /(^|\/)\.env(?:[./]|$)|\.(pem|key|p12|pfx|sqlite|db|log|zip|csv|map)$/i;
const forbiddenFolder =
  /(^|\/)(node_modules|dist|private-assets|private-data|\.local)(\/|$)/;
let issues = 0;
for (const file of files) {
  if (forbiddenFile.test(file) || forbiddenFolder.test(file)) {
    console.error(`${file}: forbidden file`);
    issues++;
  }
  const text = readFileSync(file).toString("utf8");
  if (secrets.some((pattern) => pattern.test(text))) {
    console.error(`${file}: possible secret (value hidden)`);
    issues++;
  }
}
if (issues) process.exit(1);
console.log(`Public file check passed: ${files.length} tracked files.`);
