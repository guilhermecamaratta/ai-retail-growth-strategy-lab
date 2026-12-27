import { writeFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
import config from "../src/config.json" with { type: "json" };
import { slides } from "../src/deck/slides.js";
import { openStudy } from "./browser.mjs";

// Prints the same slides as the site, one per page, with selectable text.
const study = await openStudy({ width: 1440, height: 810 });
await study.open("print");
const printed = await study.page.pdf({
  width: "1440px",
  height: "810px",
  printBackground: true,
  preferCSSPageSize: true,
});
await study.close();

const pdf = await PDFDocument.load(printed);
if (pdf.getPageCount() !== slides.length)
  throw new Error(
    `Expected ${slides.length} pages, found ${pdf.getPageCount()}.`,
  );
pdf.setTitle(`${config.title}: presentation`);
pdf.setAuthor("Guilherme Camaratta");
pdf.setSubject("Independent educational product study with synthetic data");
pdf.setKeywords(["product study", "synthetic data"]);
pdf.setCreator(`${config.shortName} presentation script`);
pdf.setProducer("pdf-lib");
pdf.setLanguage("en");
await writeFile("docs/presentation.pdf", await pdf.save());
console.log(`docs/presentation.pdf: ${slides.length} pages`);
