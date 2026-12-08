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

  const instructions = lines.map((line) => line.split(': ')[1]!) as [
    string,
    string,
    string,
  ];
  const seed = instructions[0];
  const start = Number.parseInt(instructions[1], 10);
  const length = Number.parseInt(instructions[2], 10);

  // Length after N steps = seed.length + (1 + 2 + ... + N)
  // 1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 + 9 = 45
  // 1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 = 36
  // Value of (1 + 2 + ... + N) = (N + 1) * (N / 2)

  const minStringLength = start + length + 1;
  let numSteps = 0;
  let stringLength = 0;
  while (stringLength < minStringLength) {
    numSteps++;
    stringLength = seed.length + (numSteps + 1) * (numSteps / 2);
  }

  console.log(
    `Reached min length of ${minStringLength} after ${numSteps} steps with a length of ${stringLength}`,
  );

  let fullString = seed;
  for (let step = 1; step <= numSteps; step++) {
    const startIndex = step - 1;
    const endIndex = step * 2 - 1;
    const suffix = fullString
      .slice(startIndex, endIndex)
      .split('')
      .toReversed()
      .join('');
    // console.log(`old="${fullString}", suffix="${suffix}"`);
    fullString += suffix;
  }
  const password = fullString.slice(start - 1, start + length - 1);

  // console.log({
  //   fullString,
  //   'fullString.length': fullString.length,
  //   start,
  //   length,
  //   password,
  // });

  logAnswer({
    answer: password,
    expected: USE_TEST_DATA ? 'dceacbed' : 'kmtfcdmtqtqwcdmk',
    partNum: 1,
    taskStartedAt,
  });
};

// Run task two
const runTwo = () => {
  const taskStartedAt = performance.now();
  const dataToUse = USE_TEST_DATA ? data.TEST2 : data.REAL2;
  const lines = parseLines(dataToUse);
  const instructions = lines.map((line) => line.split(': ')[1]!) as [
    string,
    string,
    string,
  ];
  const seed = instructions[0];
  const start = Number.parseInt(instructions[1], 10) + 100_000_000_000_000;
  const length = Number.parseInt(instructions[2], 10);

  // Length after N steps = seed.length + (1 + 2 + ... + N)
  // 1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 + 9 = 45
  // 1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 = 36
  // Value of (1 + 2 + ... + N) = (N + 1) * (N / 2)

  const minStringLength = start + length + 1;
  let numSteps = 0;
  let stringLength = 0;
  while (stringLength < minStringLength) {
    numSteps++;
    stringLength = seed.length + (numSteps + 1) * (numSteps / 2);
  }

  console.log(
    `Reached min length of ${minStringLength} after ${numSteps} steps with a length of ${stringLength}`,
  );

  // let fullString = seed;
  // for (let step = 1; step <= numSteps; step++) {
  //   const startIndex = step - 1;
  //   const endIndex = step * 2 - 1;
  //   const suffix = fullString
  //     .slice(startIndex, endIndex)
  //     .split('')
  //     .toReversed()
  //     .join('');
  //   // console.log(`old="${fullString}", suffix="${suffix}"`);
  //   fullString += suffix;
  // }
  // const password = fullString.slice(start - 1, start + length - 1);

  // console.log({
  //   fullString,
  //   'fullString.length': fullString.length,
  //   start,
  //   length,
  //   password,
  // });

  logAnswer({
    answer: 'hello',
    expected: USE_TEST_DATA ? 'edebcaac' : undefined,
    partNum: 2,
    taskStartedAt,
  });
};

// Export a function to run both tasks
export const runTasks = () => {
  runOne();
  runTwo();
};
