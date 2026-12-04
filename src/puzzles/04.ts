import { getDataForPuzzle, logAnswer, parseLines } from '../utils/index.ts';

// Toggle this to use test or real data
const USE_TEST_DATA = true;

// Load data from files
const data = getDataForPuzzle(import.meta.url);

const getMinInstructions = (barcode: string): number => {
  const allChars = barcode.split('');
  const noQs = allChars.filter((char) => char !== '?');
  const hasQs = allChars.length > noQs.length;
  const lettersUsed = new Set(noQs);
  let minInstructions = 1;

  // If it's only ?'s or a single letter then cost is 1 instruction
  if (lettersUsed.size > 1) {
    // Start with it being a pattern search
    let pattern = barcode.slice(0, 2);
    let patternFound = false;
    while (!patternFound) {
      const numRepeats = Math.ceil(barcode.length / pattern.length);
      const fromPattern = pattern.repeat(numRepeats).slice(0, barcode.length);

      if (fromPattern === barcode) {
        patternFound = true;
        minInstructions = pattern.length;
      }

      pattern = barcode.slice(0, pattern.length + 1);
    }

    // If there are wildcards, we need to now minimise the pattern
    if (hasQs) {
      // Ulp ... stuck ... thinking time ...
    }
  }

  return minInstructions;
};

// Run task one
const runOne = () => {
  const taskStartedAt = performance.now();
  const dataToUse = USE_TEST_DATA ? data.TEST1 : data.REAL1;
  const lines = parseLines(dataToUse);

  const totalInstructions = lines
    .map(getMinInstructions)
    .reduce((prev, next) => prev + next, 0);

  logAnswer({
    answer: totalInstructions,
    expected: USE_TEST_DATA ? 16 : undefined,
    partNum: 1,
    taskStartedAt,
  });
};

// Run task two
const runTwo = () => {
  const taskStartedAt = performance.now();
  const dataToUse = USE_TEST_DATA ? data.TEST2 : data.REAL2;
  const lines = parseLines(dataToUse);

  logAnswer({
    answer: lines.length,
    expected: USE_TEST_DATA ? undefined : undefined,
    partNum: 2,
    taskStartedAt,
  });
};

// Export a function to run both tasks
export const runTasks = () => {
  runOne();
  runTwo();
};
