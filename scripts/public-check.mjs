import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0")
  .filter(Boolean);
const patterns = [
  /AIza[0-9A-Za-z_-]{30,}/,
  /gh[pousr]_[A-Za-z0-9_]{30,}/,
  /github_pat_[A-Za-z0-9_]{30,}/,
  /sk-(?:proj-)?[A-Za-z0-9_-]{30,}/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+/,
];
let issues = 0;
for (const file of files) {
  if (
    /(^|\/)\.env(?:[./]|$)|\.(pem|key|p12|pfx|sqlite|db|log|zip|csv)$/i.test(
      file,
    ) ||
    /(^|\/)(node_modules|dist|private-assets|private-data|\.local)(\/|$)/.test(
      file,
    )
  ) {
    console.error(`${file}: forbidden file`);
    issues++;
  }
  if (patterns.some((p) => p.test(readFileSync(file).toString("utf8")))) {
    console.error(`${file}: possible secret (redacted)`);
    issues++;
  }
}
if (issues) process.exit(1);
console.log(`Public file check passed: ${files.length} tracked files.`);
