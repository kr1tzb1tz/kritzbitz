// Canonical binary glyph matrix for the Kritz Bitz logo system.
// Shared by the static SVG generator and the dynamic <BinaryLogo /> component
// so static assets and animated/interactive logos share identical geometry.

export const BINARY_SEED =
  "010000110110100001110010011010010111001101110100" +
  "001000000110100101110011001000000100101101101001" +
  "0110111001100111";

const GLYPHS = {
  k: [
    "#....",
    "#....",
    "#....",
    "#...#",
    "#..#.",
    "##...",
    "#.#..",
    "#..#.",
    "#...#",
  ],
  r: [
    "....",
    "....",
    "....",
    "#.##",
    "##..",
    "#...",
    "#...",
    "#...",
    "#...",
  ],
  i: [
    ".",
    "#",
    ".",
    "#",
    "#",
    "#",
    "#",
    "#",
    "#",
  ],
  t: [
    "....",
    ".#..",
    ".#..",
    "####",
    ".#..",
    ".#..",
    ".#..",
    ".#..",
    "..##",
  ],
  z: [
    "......",
    "......",
    "......",
    "######",
    "....#.",
    "...#..",
    "..#...",
    ".#....",
    "######",
  ],
  b: [
    "#....",
    "#....",
    "#....",
    "####.",
    "#...#",
    "#...#",
    "#...#",
    "#...#",
    "####.",
  ],
};

export const CELL_WIDTH = 10;
export const CELL_HEIGHT = 12;
export const COL_STEP = 12;
export const ROW_STEP = 14;
export const LETTER_GAP = 2;
export const ROWS = 9;

/**
 * Builds the coordinate list of binary cells for a given wordmark string.
 * Each cell has { col, row, x, y, bit, letterIndex, index, normX, normY }.
 */
export function buildBinaryLayout(text = "kritzbitz", gap = LETTER_GAP) {
  const letters = text.toLowerCase().split("");
  const cells = [];
  let colOffset = 0;
  let bitCursor = 0;

  letters.forEach((char, letterIndex) => {
    const glyph = GLYPHS[char];
    if (!glyph) return;
    const glyphWidth = glyph[0].length;

    for (let row = 0; row < glyph.length; row++) {
      for (let localCol = 0; localCol < glyphWidth; localCol++) {
        if (glyph[row][localCol] === "#") {
          const col = colOffset + localCol;
          const bit = BINARY_SEED[bitCursor % BINARY_SEED.length];
          cells.push({
            col,
            row,
            x: col * COL_STEP,
            y: row * ROW_STEP,
            bit,
            letterIndex,
            index: bitCursor,
          });
          bitCursor++;
        }
      }
    }

    colOffset += glyphWidth + (letterIndex < letters.length - 1 ? gap : 0);
  });

  const cols = colOffset;
  const width = (cols - 1) * COL_STEP + CELL_WIDTH;
  const height = (ROWS - 1) * ROW_STEP + CELL_HEIGHT;

  const normalizedCells = cells.map((cell) => ({
    ...cell,
    normX: cols > 1 ? cell.col / (cols - 1) : 0.5,
    normY: ROWS > 1 ? cell.row / (ROWS - 1) : 0.5,
  }));

  return {
    text,
    cols,
    rows: ROWS,
    width,
    height,
    cells: normalizedCells,
  };
}

export const WORDMARK_LAYOUT = buildBinaryLayout("kritzbitz", 2);
export const MARK_LAYOUT = buildBinaryLayout("kb", 2);

// Accent bit indices for the static logo — highlights the i-tittles and a few
// structural nodes subtly so the static mark carries the brand accent cleanly.
export function isAccentCell(cell, variant = "wordmark") {
  if (variant === "mark") {
    return cell.letterIndex === 1 && cell.row === 3 && cell.col === 7;
  }
  // Highlight the crisp tittles (dots) of both 'i' letters
  return (cell.letterIndex === 2 || cell.letterIndex === 6) && cell.row === 1;
}
