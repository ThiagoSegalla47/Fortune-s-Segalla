import { applyRoundMultiplier } from "./multiplierReel.js";

export const WILD = "💎";
export const SYMBOL_PRIZES = {
  "⭐": 0.2,
  "🍒": 0.5,
  "💰": 0.75,
  "🔔": 1,
  "🍀": 2,
  "🐉": 4,
  [WILD]: 8,
};

const SYMBOLS = Object.keys(SYMBOL_PRIZES);
const REGULAR_SYMBOLS = SYMBOLS.filter((symbol) => symbol !== WILD);
const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 4, 8], [2, 4, 6],
];

export const WILD_CHANCE = 0.06;
export const SPECIAL_CHANCE = 0.01;
export const SPECIAL_SPINS = 6;
export const FULL_GRID_MULTIPLIER = 10;
export const GUARANTEED_COST = 5;
const GUARANTEED_WILD_CHANCE = 0.05;

function pick(items, random) {
  return items[Math.floor(random() * items.length)];
}

export function getRandomSymbol(random = Math.random) {
  const roll = random();
  if (roll >= 1 - WILD_CHANCE) return WILD;
  const index = Math.floor(roll / (1 - WILD_CHANCE) * REGULAR_SYMBOLS.length);
  return REGULAR_SYMBOLS[index];
}

export function createRandomGrid(random = Math.random) {
  return Array.from({ length: 3 }, () =>
    Array.from({ length: 3 }, () => getRandomSymbol(random))
  );
}

export function createGuaranteedWinGrid(random = Math.random) {
  const grid = createRandomGrid(random);
  const line = pick(LINES, random);
  // The guaranteed line has a uniform target, including a possible all-WILD line.
  const target = pick(SYMBOLS, random);
  line.forEach((cell, index) => {
    const replace = index > 0 && random() < GUARANTEED_WILD_CHANCE;
    grid[Math.floor(cell / 3)][cell % 3] = replace ? WILD : target;
  });
  return grid;
}

export function drawSpecialTarget(random = Math.random) {
  return random() < SPECIAL_CHANCE ? pick(REGULAR_SYMBOLS, random) : null;
}

export function calculateWinWithHighlights(grid, round, fullBonus = false) {
  const { baseBet, multiplier } = round;
  const cells = grid.flat();
  const winCells = new Set();
  const winLines = [];
  const bonus = fullBonus ? FULL_GRID_MULTIPLIER : 1;
  let payout = 0;
  let paidCents = 0;

  for (const line of LINES) {
    const symbols = line.map((index) => cells[index]);
    const target = symbols.find((symbol) => symbol !== WILD) ?? WILD;
    if (symbols.every((symbol) => symbol === WILD || symbol === target)) {
      payout += baseBet * SYMBOL_PRIZES[target];
      // Split the rounded total so the labels add up to the credited amount.
      const totalCents = Math.round(applyRoundMultiplier(payout * bonus, multiplier) * 100);
      winLines.push({ cells: line, amount: (totalCents - paidCents) / 100 });
      paidCents = totalCents;
      line.forEach((cell) => winCells.add(`${Math.floor(cell / 3)}-${cell % 3}`));
    }
  }

  return { payout: paidCents / 100, winCells, winLines };
}
