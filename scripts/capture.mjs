import { mkdir } from "node:fs/promises";
import { openStudy } from "./browser.mjs";

// Refreshes the screenshots used in the README.
const screens = [
  { file: "presentation", route: "present/direction" },
  { file: "diagnosis", route: "present/acquisition-mix" },
  { file: "overview", route: "explore" },
  { file: "decision-lab", route: "lab" },
  { file: "workflow", route: "prototype" },
  {
    file: "ai-analyst",
    route: "analyst",
    ask: "What if participation is 20% and incrementality is 35%?",
  },
];

await mkdir("docs/screenshots", { recursive: true });
const study = await openStudy({ width: 1440, height: 900 });
for (const { file, route, ask, click } of screens) {
  await study.open(route);
  if (click)
    await study.page.getByRole("button", { name: click }).first().click();
  if (ask) {
    await study.page.locator("#question").fill(ask);
    await study.page.keyboard.press("Enter");
  }
  await study.page.waitForTimeout(500);
  await study.page.evaluate(() => {
    document.activeElement?.blur();
    window.scrollTo(0, 0);
  });
  await study.page.screenshot({
    path: `docs/screenshots/${file}.jpg`,
    type: "jpeg",
    quality: 88,
  });
  console.log(`docs/screenshots/${file}.jpg`);
}
await study.close();
