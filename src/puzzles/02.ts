// oxlint-disable unicorn/no-array-for-each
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
  const program = lines[0]!;

  const REPEATING_STRING = 'roygbv';
  const strToIdxMap = new Map<string, number>();
  REPEATING_STRING.split('').forEach((letter, idx) =>
    strToIdxMap.set(letter, idx),
  );

  let robotPos = 0;
  let patternPos = 0;
  for (const nextInstruction of program) {
    const colourIdx = strToIdxMap.get(nextInstruction)!;
    if (colourIdx > patternPos) {
      const distance = colourIdx - patternPos;
      robotPos += distance;
    } else {
      const distance = colourIdx + REPEATING_STRING.length - patternPos;
      robotPos += distance;
    }
    patternPos = colourIdx;
  }

  logAnswer({
    answer: robotPos,
    expected: USE_TEST_DATA ? 16 : 3_714,
    partNum: 1,
    taskStartedAt,
  });
};

// Run task two
const runTwo = () => {
  const taskStartedAt = performance.now();
  const dataToUse = USE_TEST_DATA ? data.TEST2 : data.REAL2;
  const lines = parseLines(dataToUse);

  const program = lines[0]!;
  const letterBuckets = new Map<string, number>();
  for (const nextLetter of program) {
    const currentVal = letterBuckets.get(nextLetter) ?? 0;
    letterBuckets.set(nextLetter, currentVal + 1);
  }

  const REPEATING_STRING = 'roygbv';
  const strToIdxMap = new Map<string, number>();
  REPEATING_STRING.split('').forEach((letter, idx) =>
    strToIdxMap.set(letter, idx),
  );

  let robotPos = 0;
  let patternPos = 0;
  while (letterBuckets.size > 0) {
    const possibleInstructions = letterBuckets.keys();
    let greatestDistance = 0;
    let nextInstructionToUse = '';
    let nextPatternPos = 0;

    for (const candidateInstruction of possibleInstructions) {
      const colourIdx = strToIdxMap.get(candidateInstruction)!;
      const distance =
        colourIdx > patternPos
          ? colourIdx - patternPos
          : colourIdx + REPEATING_STRING.length - patternPos;
      if (distance > greatestDistance) {
        greatestDistance = distance;
        nextInstructionToUse = candidateInstruction;
        nextPatternPos = colourIdx;
      }
    }

    patternPos = nextPatternPos;
    robotPos += greatestDistance;
    robotPos +=
      (letterBuckets.get(nextInstructionToUse)! - 1) * REPEATING_STRING.length;
    letterBuckets.delete(nextInstructionToUse);
  }

  logAnswer({
    answer: robotPos,
    expected: USE_TEST_DATA ? 32 : 6_097,
    partNum: 2,
    taskStartedAt,
  });
};

// Export a function to run both tasks
export const runTasks = () => {
  runOne();
  runTwo();
};
