import assert from "node:assert/strict";
import test from "node:test";
import { paylineHeights } from "../src/fortunessegalla/paylineGeometry.js";
import {
  calculateWinWithHighlights, createGuaranteedWinGrid, drawSpecialTarget, getRandomSymbol,
} from "../src/fortunessegalla/gameRules.js";

test("ordinary symbols share 94% of the reel and the special event triggers on 1%", () => {
  const counts = new Map();
  let events = 0;
  for (let i = 0; i < 600; i++) {
    const random = () => (i + 0.5) / 600;
    const symbol = getRandomSymbol(random);
    counts.set(symbol, (counts.get(symbol) ?? 0) + 1);
    const target = drawSpecialTarget(random);
    if (target) {
      assert.notEqual(target, "💎");
      events++;
    }
  }
  assert.equal(events, 6);
  assert.equal(counts.get("💎"), 36);
  counts.delete("💎");
  assert.deepEqual([...counts.values()], [94, 94, 94, 94, 94, 94]);
  assert.equal(getRandomSymbol(() => 1 - Number.EPSILON / 2), "💎");
});

test("a forced line can pay less than the cost and uses the base bet", () => {
  const grid = [
    ["⭐", "💎", "⭐"],
    ["🍀", "🔔", "🍒"],
    ["🐉", "💰", "🍀"],
  ];
  const round = { baseBet: 2.4, spinCost: 12, multiplier: 2 };
  const { payout, winCells, winLines } = calculateWinWithHighlights(grid, round);
  assert.equal(payout, 0.96);
  assert.deepEqual(winLines, [{ cells: [0, 1, 2], amount: 0.96 }]);
  assert.deepEqual(winCells, new Set(["0-0", "0-1", "0-2"]));
});

test("all five guaranteed line choices produce a prize", () => {
  for (let line = 0; line < 5; line++) {
    const values = [0.1, 0.3, 0.4, 0.6, 0.7, 0.8, 0.3, 0.4, 0.1, (line + 0.5) / 5, 0.8, 0.04, 0.5];
    const grid = createGuaranteedWinGrid(() => values.shift());
    const { payout } = calculateWinWithHighlights(grid, { baseBet: 1, multiplier: null });
    assert.ok(payout >= 4);
  }
});

test("both diagonals pay through a shared WILD and only highlight the center once", () => {
  const grid = [
    ["🍀", "⭐", "🍒"],
    ["🐉", "💎", "🔔"],
    ["🍒", "💰", "🍀"],
  ];
  const { payout, winCells, winLines } = calculateWinWithHighlights(grid, { baseBet: 0.4, multiplier: null });
  assert.equal(payout, 1);
  assert.equal(winCells.size, 5);
  assert.deepEqual(winLines, [
    { cells: [0, 4, 8], amount: 0.8 },
    { cells: [2, 4, 6], amount: 0.2 },
  ]);
});

test("a losing grid has no lines to display", () => {
  const grid = [
    ["🍀", "⭐", "🍒"],
    ["🐉", "💰", "🔔"],
    ["🍒", "💰", "🍀"],
  ];
  const result = calculateWinWithHighlights(grid, { baseBet: 1, multiplier: 10 });
  assert.deepEqual(result.winLines, []);
  assert.equal(result.payout, 0);
});

test("the animation follows each winning line from left to right", () => {
  const grid = Array.from({ length: 3 }, () => ["⭐", "⭐", "⭐"]);
  const { winLines } = calculateWinWithHighlights(grid, { baseBet: 1, multiplier: null });
  assert.deepEqual(winLines.map(({ cells }) => paylineHeights(cells)), [
    [50, 50, 50],
    [150, 150, 150],
    [250, 250, 250],
    [50, 150, 250],
    [250, 150, 50],
  ]);
});

test("the 10x full event bonus stacks once with the carousel across all five lines", () => {
  const grid = Array.from({ length: 3 }, () => ["💎", "💎", "💎"]);
  const round = { baseBet: 0.4, spinCost: 2, multiplier: 5 };
  assert.equal(calculateWinWithHighlights(grid, round).payout, 80);
  const { payout, winLines } = calculateWinWithHighlights(grid, round, true);
  assert.equal(payout, 800);
  assert.deepEqual(winLines.map(({ amount }) => amount), [160, 160, 160, 160, 160]);
});
