// oxlint-disable unicorn/no-array-for-each no-loop-func no-unused-expressions
import { getDataForPuzzle, logAnswer, parseLines } from '../utils/index.ts';

// Toggle this to use test or real data
const USE_TEST_DATA = false;

// Load data from files
const data = getDataForPuzzle(import.meta.url);

// Run task one
const runOne = () => {
  const taskStartedAt = performance.now();
  const dataToUse = USE_TEST_DATA ? data.TEST1 : data.REAL1;
  const lines = parseLines(dataToUse);

  const treesMap = new Map<number, number[]>();
  for (let row = 0; row < lines.length; row++) {
    const line = lines[row]!;
    const treesOnRow: number[] = [];
    for (let col = 0; col < line.length; col++) {
      const char = line[col];
      if (char === '#') {
        treesOnRow.push(col);
      }
    }
    treesMap.set(row, treesOnRow);
  }

  let squares = 0;
  for (const [row, cols] of treesMap.entries()) {
    if (cols.length === 0) {
      continue;
    }

    // oxlint-disable-next-line no-loop-func
    cols.slice(1).forEach((col, colIdx) => {
      const prevCols = cols.slice(0, colIdx + 1);
      // console.log({ row, col, cols, prevCols });
      for (const prevCol of prevCols) {
        const squareSide = col - prevCol;
        const upperRow = treesMap.get(row - squareSide);
        // console.log({ upperRow });
        if (upperRow) {
          const isSquare =
            upperRow.includes(col) && upperRow.includes(col - squareSide);
          if (isSquare) {
            squares++;
          }
        }
      }
    });
  }

  logAnswer({
    answer: squares,
    expected: USE_TEST_DATA ? 30 : 279,
    partNum: 1,
    taskStartedAt,
  });
};

// Run task two
const runTwo = () => {
  const taskStartedAt = performance.now();
  const dataToUse = USE_TEST_DATA ? data.TEST2 : data.REAL2;
  const lines = parseLines(dataToUse);
  const ROW_LENGTH = lines[0]!.length;

  const treesMap = new Map<number, number[]>();
  for (let row = 0; row < lines.length; row++) {
    const line = lines[row]!;
    const treesOnRow: number[] = [];
    for (let col = 0; col < line.length; col++) {
      const char = line[col];
      if (char === '#') {
        treesOnRow.push(col);
      }
    }
    treesMap.set(row, treesOnRow);
  }

  let numSquares = 0;
  for (const [corner4row, nextRow] of treesMap.entries()) {
    for (const corner4col of nextRow) {
      const maxRotation = Math.max(0, ROW_LENGTH - corner4col - 1);
      const corner3minRow = Math.max(1, corner4row - maxRotation);

      if (corner4row < corner3minRow) {
        continue;
      }

      for (let rotation = 0; rotation <= maxRotation; rotation++) {
        const corner3rowIdx = corner4row - rotation;
        const corner3row = treesMap.get(corner3rowIdx);

        if (corner3row) {
          for (const corner3col of corner3row) {
            if (corner3col >= corner4col) {
              continue;
            }

            const squareSide = corner4col - corner3col + rotation;
            const c1 = {
              row: corner3rowIdx - squareSide + rotation,
              col: corner3col + rotation,
            };
            const c2 = {
              row: c1.row + rotation,
              col: corner4col + rotation,
            };

            if (c1.row < 0 || c2.row < 0) {
              continue;
            }

            if (c1.row === c2.row && c1.col === c2.col) {
              continue;
            }

            const isC1valid = treesMap.get(c1.row)?.includes(c1.col);
            const isC2valid = treesMap.get(c2.row)?.includes(c2.col);
            if (isC1valid && isC2valid) {
              numSquares++;
            }
          }
        }
      }
    }
  }

  logAnswer({
    answer: numSquares,
    expected: USE_TEST_DATA ? 196 : 1_110,
    partNum: 2,
    taskStartedAt,
  });
};

// Export a function to run both tasks
export const runTasks = () => {
  runOne();
  runTwo();
};
