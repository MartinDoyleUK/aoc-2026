// oxlint-disable no-unused-expressions
import { getDataForPuzzle, logAnswer, parseLines } from '../utils/index.ts';

// Toggle this to use test or real data
const USE_TEST_DATA = true;

// Load data from files
const data = getDataForPuzzle(import.meta.url);

const REGEXPS = {
  Number: /^(\d)$/u,
  Multiply: /^\*(\d)$/u,
  Divide: /^\/(\d)$/u,
  Sub: /^(\d)->(\d)$/u,
  Oct: /^oct$/u,
  Bksp: /^bksp$/u,
};

const applyButton = (value: number, button: string): number | undefined => {
  let match: RegExpExecArray | null = null;
  let applied = 0;
  if ((match = REGEXPS.Number.exec(button))) {
    applied = Number.parseInt(`${value}${match[1]}`, 10);
  } else if ((match = REGEXPS.Multiply.exec(button))) {
    applied = value * Number.parseInt(`${match[1]}`, 10);
  } else if ((match = REGEXPS.Divide.exec(button))) {
    const updated = value / Number.parseInt(`${match[1]}`, 10);
    applied = Math.floor(updated);
  } else if ((match = REGEXPS.Sub.exec(button))) {
    const updated = `${value}`.replaceAll(match[1]!, match[2]!);
    applied = Number.parseInt(updated, 10);
  } else if ((match = REGEXPS.Oct.exec(button))) {
    applied = Number.parseInt(value.toString(8), 10);
  } else if ((match = REGEXPS.Bksp.exec(button))) {
    const updated = `${value}`.slice(0, -1);
    applied = updated.length === 0 ? 0 : Number.parseInt(updated, 10);
  } else {
    throw new EvalError(`Invalid button found: "${button}"`);
  }

  if (applied > 10_000) {
    return undefined;
  }

  return applied;
};

const buttonPresses = new Set<string>();
const getPossibleNumbers = ({
  buttons,
  maxPresses,
  numButtonsPressed,
  nextButton,
  value = 0,
}: {
  buttons: string[];
  maxPresses?: number;
  numButtonsPressed: number;
  nextButton: string;
  value?: number;
}): number[] => {
  const possibleNumbers: number[] = [];

  const buttonPress = `${value}_${nextButton}`;
  if (maxPresses === undefined && buttonPresses.has(buttonPress)) {
    console.log(
      `❌ Already tried pressing [${nextButton}] with value ${value}`,
    );
    return possibleNumbers;
  }
  buttonPresses.add(buttonPress);

  const appliedValue = applyButton(value, nextButton);
  // const indent = ' '.repeat(numButtonsPressed);
  // console.log(
  //   `${indent}Applying [${nextButton}] to ${value} gives ${appliedValue}`,
  // );

  if (appliedValue === undefined) {
    return possibleNumbers;
  } else {
    possibleNumbers.push(appliedValue);
  }

  // If we've pressed our limit of buttons then stop now
  if (maxPresses !== undefined && numButtonsPressed + 1 >= maxPresses) {
    return possibleNumbers;
  }

  const buttonsQueue = [...buttons];
  let nextButtonInQueue: string | undefined;
  while ((nextButtonInQueue = buttonsQueue.shift())) {
    possibleNumbers.push(
      ...getPossibleNumbers({
        buttons,
        maxPresses,
        numButtonsPressed: numButtonsPressed + 1,
        nextButton: nextButtonInQueue,
        value: appliedValue,
      }),
    );
  }

  return possibleNumbers;
};

// Run task one
const runOne = () => {
  const taskStartedAt = performance.now();
  const dataToUse = USE_TEST_DATA ? data.TEST1 : data.REAL1;
  const lines = parseLines(dataToUse);
  const buttons = lines[0]!
    .split(' ')
    .map((buttonStr) => buttonStr.replaceAll(/^\[|\]$/gu, ''));

  const possibleNumbers = [];
  const buttonsQueue = [...buttons];
  while (buttonsQueue.length > 0) {
    possibleNumbers.push(
      ...getPossibleNumbers({
        buttons,
        maxPresses: 3,
        numButtonsPressed: 0,
        nextButton: buttonsQueue.pop()!,
      }),
    );
  }
  const deduped = new Set(possibleNumbers);
  const answer = deduped.values().reduce((prev, next) => prev + next, 0);

  // console.log({
  //   possibleNumbers: deduped
  //     .values()
  //     .toArray()
  //     .toSorted((a, b) => a - b),
  // });

  logAnswer({
    answer,
    expected: USE_TEST_DATA ? 4_268 : 25_282,
    partNum: 1,
    taskStartedAt,
  });
};

// Run task two
const runTwo = () => {
  const taskStartedAt = performance.now();
  const dataToUse = USE_TEST_DATA ? data.TEST2 : data.REAL2;
  const lines = parseLines(dataToUse);
  const buttons = lines[0]!
    .split(' ')
    .map((buttonStr) => buttonStr.replaceAll(/^\[|\]$/gu, ''));

  buttonPresses.clear();
  const possibleNumbers = [];
  const buttonsQueue = [...buttons];
  while (buttonsQueue.length > 0) {
    possibleNumbers.push(
      ...getPossibleNumbers({
        buttons,
        nextButton: buttonsQueue.pop()!,
        numButtonsPressed: 0,
      }),
    );
  }
  const deduped = new Set(possibleNumbers);
  const answer = deduped.values().reduce((prev, next) => prev + next, 0);

  // console.log({
  //   possibleNumbers: deduped
  //     .values()
  //     .toArray()
  //     .toSorted((a, b) => a - b),
  // });

  logAnswer({
    answer,
    expected: USE_TEST_DATA ? 35_332_647 : undefined,
    partNum: 2,
    taskStartedAt,
  });
};

// Export a function to run both tasks
export const runTasks = () => {
  runOne();
  runTwo();
};
