// The SVG spans 300 units. Index by column even when a line starts on the right.
export function paylineHeights(cells) {
  const heights = [];
  for (const cell of cells) {
    heights[cell % 3] = Math.floor(cell / 3) * 100 + 50;
  }
  return heights;
}
