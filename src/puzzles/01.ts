import { getDataForPuzzle, logAnswer, parseLines } from '../utils/index.ts';

// Toggle this to use test or real data
const USE_TEST_DATA = false;

// Load data from files
const data = getDataForPuzzle(import.meta.url);

// Run task one
const runOne = () => {
  const taskStartedAt = performance.now();
  const dataToUse = USE_TEST_DATA ? data.TEST1 : data.REAL1;
  const lines = parseLines(dataToUse).map((line) => Number.parseInt(line, 10));

  const counts = new Map<number, number>();
  for (const nextIndex of lines) {
    const newValue = (counts.get(nextIndex) ?? 0) + 1;
    counts.set(nextIndex, newValue);
  }

  const sorted = counts
    .entries()
    .toArray()
    .toSorted(([, aVal], [, bVal]) => bVal - aVal)
    .map(([key]) => key);
  const answer = sorted.splice(0, 3).reduce((prev, next) => prev * next, 1);

  logAnswer({
    answer,
    expected: USE_TEST_DATA ? 186_276 : 273_992_372,
    partNum: 1,
    taskStartedAt,
  });
};

// Run task two
const runTwo = () => {
  const taskStartedAt = performance.now();
  const dataToUse = USE_TEST_DATA ? data.TEST2 : data.REAL2;
  const lines = parseLines(dataToUse).map((line) => Number.parseInt(line, 10));

  const counts = new Map<number, number>();
  for (const nextIndex of lines) {
    const newValue = (counts.get(nextIndex) ?? 0) + 1;
    counts.set(nextIndex, newValue);
  }

  const sorted = counts
    .entries()
    .toArray()
    .toSorted(([, aVal], [, bVal]) => aVal - bVal)
    .map(([key]) => key);

  const answer = sorted.splice(0, 3).reduce((prev, next) => prev * next, 1);

  logAnswer({
    answer,
    expected: USE_TEST_DATA ? 193_050 : 100_606_968,
    partNum: 2,
    taskStartedAt,
  });
};

// Export a function to run both tasks
export const runTasks = () => {
  runOne();
  runTwo();
};
