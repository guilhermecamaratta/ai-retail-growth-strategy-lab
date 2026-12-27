import test from "node:test";
import assert from "node:assert/strict";
import { createHistory } from "../src/data/dataset.js";
import {
  HURDLE,
  OWNED_TARGET,
  channelTable,
  diagnosis,
  mixByPeriod,
  mixScenario,
  pilotEconomics,
  rankedChannels,
  referralFunnel,
  requiredLift,
  rice,
  sampleSizePerArm,
} from "../src/lib/model.js";
import { sources, slides } from "../src/deck/slides.js";

test("the synthetic history is the same on every run", () => {
  assert.deepEqual(createHistory(), createHistory());
});

test("paid and owned shares always add up to the whole", () => {
  for (const period of mixByPeriod())
    assert.ok(Math.abs(period.paidShare + period.ownedShare - 1) < 1e-9);
  const d = diagnosis();
  assert.ok(d.paidShareNow > d.paidShareStart);
  assert.ok(d.ownedGrowth < 0 && d.totalGrowth > 0);
});

test("channels are ranked with one formula", () => {
  assert.equal(rice({ reach: 100, impact: 2, confidence: 0.5, effort: 4 }), 25);
  const ranked = rankedChannels();
  assert.ok(ranked.length <= channelTable().length);
  for (let index = 1; index < ranked.length; index += 1)
    assert.ok(ranked[index - 1].rice >= ranked[index].rice);
});

test("the required lift reaches the owned target exactly", () => {
  for (const mode of ["pilot", "scale"]) {
    const result = mixScenario({ mode, ownedLift: requiredLift(mode) });
    assert.ok(Math.abs(result.ownedShare - OWNED_TARGET) < 0.001, mode);
  }
});

test("more new purchases never make the pilot look worse", () => {
  const low = pilotEconomics({ incrementality: 20 });
  const high = pilotEconomics({ incrementality: 60 });
  assert.ok(high.net > low.net);
  assert.equal(high.cost, low.cost);
  const even = pilotEconomics({ incrementality: low.breakEven * 100 });
  assert.ok(Math.abs(even.net) < 1);
  assert.ok(HURDLE > 0);
});

test("zero participation costs only the program itself", () => {
  const empty = pilotEconomics({}, referralFunnel({ participation: 0 }));
  assert.equal(empty.incremental, 0);
  assert.ok(empty.net < 0);
});

test("a smaller expected uplift needs a larger sample", () => {
  assert.ok(sampleSizePerArm(0.1, 0.05) > sampleSizePerArm(0.1, 0.2));
});

test("every slide has text, notes and a known source", () => {
  assert.equal(new Set(slides.map((slide) => slide.slug)).size, slides.length);
  for (const slide of slides) {
    assert.ok(slide.points.length > 0, slide.slug);
    assert.ok(slide.notes, slide.slug);
    for (const id of slide.sources)
      assert.ok(sources[id], `${slide.slug} ${id}`);
  }
});
