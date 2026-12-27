import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import * as hints from "../src/deck/hints.js";
import {
  count,
  mixByPeriod,
  rankedChannels,
  signals,
} from "../src/lib/model.js";

const cards = [];
const isCard = (value) =>
  value && typeof value === "object" && typeof value.title === "string";
const collect = (value) => {
  if (isCard(value)) cards.push(value);
  else if (value && typeof value === "object")
    Object.values(value).forEach(collect);
};
Object.values(hints).forEach(collect);
rankedChannels().forEach((row, index) =>
  cards.push(hints.channelHint(row), hints.returnHint(row, index + 1)),
);
for (let share = 0; share <= 70; share += 5) cards.push(hints.roiHint(share));
signals.forEach((row) => cards.push(hints.signalHint(row)));

test("every detail card has a title, a content and a known color", () => {
  assert.ok(cards.length >= 70, `${cards.length} cards`);
  for (const card of cards) {
    assert.ok(card.title.length > 2);
    assert.match(card.tone, /^[a-z]+$/, card.title);
    assert.ok(
      ["text", "stats", "rows", "list", "bars", "formula"].some(
        (key) => card[key],
      ),
      card.title,
    );
  }
});

test("detail cards never show a broken number", () => {
  for (const card of cards)
    assert.doesNotMatch(
      JSON.stringify(card),
      /undefined|NaN|null|Infinity|\[object/,
      card.title,
    );
});

test("bars inside a card stay between zero and one", () => {
  for (const card of cards)
    for (const item of card.bars?.items ?? [])
      assert.ok(
        item.share >= 0 && item.share <= 1,
        `${card.title}, ${item.name}`,
      );
});

test("a period card repeats the totals of the chart", () => {
  mixByPeriod().forEach((period, index) => {
    const card = hints.periodHints[index];
    assert.equal(card.stats[0][1], count(period.total));
    assert.equal(
      Math.round(card.bars.items.reduce((sum, item) => sum + item.share, 0)),
      1,
    );
  });
});

test("the study says what kind of company it is about", async () => {
  const about = JSON.parse(
    await readFile(new URL("../src/about.json", import.meta.url), "utf8"),
  );
  const readme = await readFile(
    new URL("../README.md", import.meta.url),
    "utf8",
  );
  assert.ok(about.people.length >= 3 && about.terms.length >= 3);
  assert.match(about.company, /^A fictional /);
  assert.ok(readme.slice(0, 400).includes(about.segment));
});
