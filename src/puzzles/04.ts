// oxlint-disable no-labels
import { getDataForPuzzle, logAnswer, parseLines } from '../utils/index.ts';

// Toggle this to use test or real data
const USE_TEST_DATA = false;

// Load data from files
const data = getDataForPuzzle(import.meta.url);

// const patternMatcher = (barcode: string) => ({
//   matches: (pattern: string): boolean => {
//     if (pattern === '') {
//       return false;
//     }

//     const numRepeats = Math.ceil(barcode.length / pattern.length);
//     const fromPattern = pattern.repeat(numRepeats).slice(0, barcode.length);
//     let matches = true;

//     for (let i = 0; i < barcode.length; i++) {
//       if (barcode[i] !== '?' && barcode[i] !== fromPattern[i]) {
//         matches = false;
//         break;
//       }
//     }

//     console.log(
//       `${matches ? '✅' : '❌'} Pattern "${pattern}" ${matches ? 'DOES' : 'does NOT'} match barcode "${barcode}"`,
//     );
//     return matches;
//   },
// });

const getMinInstructions = (barcode: string): number => {
  console.log(`
"${barcode}"`);

  // Setup the matcher
  // const matcher = patternMatcher(barcode);

  // Repeating, growing window ...
  let patternLen = 1;
  lengthLoop: for (; patternLen <= barcode.length; patternLen++) {
    let testPattern = barcode.slice(0, patternLen);
    console.log({ patternLen, testPattern });
    for (let i = 0; i <= barcode.length; i += patternLen) {
      const comparisonStr = barcode.slice(i, i + patternLen);
      console.log({ i });
      for (let j = 0; j < comparisonStr.length; j++) {
        console.log({ j, testPattern, comparisonStr });
        if (testPattern[j] === comparisonStr[j] || comparisonStr[j] === '?') {
          // Carry on
          console.log('🟢  Pattern matching so far ... keep going!');
        } else if (testPattern[j] === '?') {
          console.log(
            `➕  Adding ${comparisonStr[j]} to testPattern "${testPattern}" in pos ${j}`,
          );
          const updatedPattern = testPattern.split('');
          updatedPattern.splice(j, 1, comparisonStr[j]!);
          testPattern = updatedPattern.join('');
        } else {
          console.log('❌  Pattern failed ... increment pattern length');
          continue lengthLoop;
        }
      }
    }

    console.log(`✅  Pattern matches: "${testPattern}"`);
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
