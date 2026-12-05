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

const applyButton = (value: number, button: string): number => {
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
    return value;
  }

  return applied;
};

const getPossibleNumbers = ({
  buttons,
  nextButton,
  value = 0,
  numToPress = 2,
}: {
  buttons: string[];
  nextButton: string;
  value?: number;
  numToPress?: number;
}): number[] => {
  const possibleNumbers: number[] = [];

  const appliedValue = applyButton(value, nextButton);
  // const indentSize = numToPress === 2 ? 0 : numToPress === 1 ? 2 : 4;
  // console.log(
  //   `${' '.repeat(indentSize)}Applying [${nextButton}] to ${value} gives ${appliedValue} (still to press = ${numToPress})`,
  // );
  if (!Number.isNaN(appliedValue)) {
    possibleNumbers.push(appliedValue);
  }

  if (numToPress === 0 || (numToPress === -1 && appliedValue === value)) {
    return possibleNumbers;
  }

  const buttonsQueue = [...buttons];
  let nextButtonInQueue: string | undefined;
  while ((nextButtonInQueue = buttonsQueue.shift())) {
    possibleNumbers.push(
      ...getPossibleNumbers({
        buttons,
        nextButton: nextButtonInQueue,
        value: appliedValue,
        numToPress: numToPress - 1,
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
      ...getPossibleNumbers({ nextButton: buttonsQueue.pop()!, buttons }),
    );
  }
  const deduped = new Set(possibleNumbers);
  const answer = deduped.values().reduce((prev, next) => prev + next, 0);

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

  const possibleNumbers = [];
  const buttonsQueue = [...buttons];
  while (buttonsQueue.length > 0) {
    possibleNumbers.push(
      ...getPossibleNumbers({
        nextButton: buttonsQueue.pop()!,
        buttons,
        numToPress: -1,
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
