// oxlint-disable no-labels
import { getDataForPuzzle, logAnswer, parseLines } from '../utils/index.ts';

// Toggle this to use test or real data
const USE_TEST_DATA = false;

// Load data from files
const data = getDataForPuzzle(import.meta.url);

const getMinInstructions = (barcode: string): number => {
  let patternLen = 1;
  lengthLoop: for (; patternLen <= barcode.length; patternLen++) {
    let testPattern = barcode.slice(0, patternLen);
    for (let i = 0; i <= barcode.length; i += patternLen) {
      const comparisonStr = barcode.slice(i, i + patternLen);
      for (let j = 0; j < comparisonStr.length; j++) {
        if (testPattern[j] === comparisonStr[j] || comparisonStr[j] === '?') {
          // Carry on
        } else if (testPattern[j] === '?') {
          const updatedPattern = testPattern.split('');
          updatedPattern.splice(j, 1, comparisonStr[j]!);
          testPattern = updatedPattern.join('');
        } else {
          continue lengthLoop;
        }
      }
    }
    // Pattern must match
    break;
  }

  return patternLen;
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
    expected: USE_TEST_DATA ? 16 : 7_924,
    partNum: 1,
    taskStartedAt,
  });
};

// Run task two
const runTwo = () => {
  const taskStartedAt = performance.now();
  const dataToUse = USE_TEST_DATA ? data.TEST2 : data.REAL2;
  const barcode = parseLines(dataToUse).join('');

  const patternLength = getMinInstructions(barcode);

  logAnswer({
    answer: patternLength,
    expected: USE_TEST_DATA ? 16 : 1_872,
    partNum: 2,
    taskStartedAt,
  });
};

// Export a function to run both tasks
export const runTasks = () => {
  runOne();
  runTwo();
};
