import { getDataForPuzzle, logAnswer, parseLines } from '../utils/index.ts';

// Toggle this to use test or real data
const USE_TEST_DATA = true;

// Load data from files
const data = getDataForPuzzle(import.meta.url);

const patternMatcher = (barcode: string) => ({
  matches: (pattern: string): boolean => {
    if (pattern === '') {
      return false;
    }

    const numRepeats = Math.ceil(barcode.length / pattern.length);
    const fromPattern = pattern.repeat(numRepeats).slice(0, barcode.length);
    let matches = true;

    for (let i = 0; i < barcode.length; i++) {
      if (barcode[i] !== '?' && barcode[i] !== fromPattern[i]) {
        matches = false;
        break;
      }
    }

    console.log(
      `${matches ? '✅' : '❌'} Pattern "${pattern}" ${matches ? 'DOES' : 'does NOT'} match barcode "${barcode}"`,
    );
    return matches;
  },
});

const getMinInstructions = (barcode: string): number => {
  // Setup the matcher
  const matcher = patternMatcher(barcode);

  // Some kind of growing window that overwrites ?'s speculatively while it moves until it matches??
  let pattern = '';
  let qMarksBacklog = 0;
  // oxlint-disable-next-line typescript/prefer-for-of
  for (let i = 0; i < barcode.length; i++) {
    const nextChar = barcode[i];
    const isQ = nextChar === '?';
    if (isQ) {
      qMarksBacklog++;
      continue;
    } else {
      pattern += nextChar;
    }

    if (matcher.matches(pattern)) {
      break;
    }
  }

  // // Find the smallest unique pattern. Start by trimming the string.
  // const trimmed = barcode.replaceAll(/^\?+|\?+$/gu, '');
  // if (matcher.matches(trimmed)) {
  //   return trimmed.length;
  // }

  //   // Start with it being a pattern search
  //   let pattern = barcode.slice(0, 2);
  //   let patternFound = false;
  //   while (!patternFound) {
  //     const numRepeats = Math.ceil(barcode.length / pattern.length);
  //     const fromPattern = pattern.repeat(numRepeats).slice(0, barcode.length);

  //     if (fromPattern === barcode) {
  //       patternFound = true;
  //       minInstructions = pattern.length;
  //     }

  //     pattern = barcode.slice(0, pattern.length + 1);
  //   }

  //   // If there are wildcards, we need to now minimise the pattern
  //   if (hasQs) {
  //     // Ulp ... stuck ... thinking time ...
  //   }
  // }

  return pattern.length;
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
