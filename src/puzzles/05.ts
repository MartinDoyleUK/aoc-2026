// oxlint-disable no-unused-expressions
import { getDataForPuzzle, logAnswer, parseLines } from '../utils/index.ts';

// A button to be pressed
type EnqueuedButton = {
  button: string;
  press: number;
  value: number;
};

// Toggle this to use test or real data
const USE_TEST_DATA = false;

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
  let applied: number;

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

  return applied;
};

// Run task one
const runOne = () => {
  const taskStartedAt = performance.now();
  const dataToUse = USE_TEST_DATA ? data.TEST1 : data.REAL1;
  const lines = parseLines(dataToUse);
  const buttons = lines[0]!
    .split(' ')
    .map((buttonStr) => buttonStr.replaceAll(/^\[|\]$/gu, ''));

  const possibleNumbers = new Set<number>();
  const queue = buttons.slice().map<EnqueuedButton>((button) => ({
    button,
    press: 1,
    value: 0,
  }));
  let thisButton: EnqueuedButton | undefined;
  while ((thisButton = queue.pop())) {
    const { button, value, press } = thisButton;

    if (press > 3) {
      continue;
    }

    // Apply the button
    const applied = applyButton(value, button);
    possibleNumbers.add(applied);

    // Work out the next buttons to push
    queue.push(
      ...buttons.slice().map<EnqueuedButton>((nextButton) => ({
        button: nextButton,
        press: press + 1,
        value: applied,
      })),
    );
  }

  const answer = possibleNumbers
    .values()
    .reduce((prev, next) => prev + next, 0);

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

  const pressedButtons = new Set<string>();
  const possibleNumbers = new Set<number>();
  const queue = buttons.slice().map<EnqueuedButton>((button) => ({
    button,
    press: 1,
    value: 0,
  }));
  let thisButton: EnqueuedButton | undefined;
  while ((thisButton = queue.pop())) {
    const { button, value, press } = thisButton;

    // Store the button-press
    const buttonPress = `${button}_${value}`;
    if (pressedButtons.has(buttonPress)) {
      continue;
    }
    pressedButtons.add(buttonPress);

    // Apply the button
    const applied = applyButton(value, button);
    if (applied >= 10_000) {
      continue;
    }
    possibleNumbers.add(applied);

    // Work out the next buttons to push
    queue.push(
      ...buttons.slice().map<EnqueuedButton>((nextButton) => ({
        button: nextButton,
        press: press + 1,
        value: applied,
      })),
    );
  }

  const answer = possibleNumbers
    .values()
    .reduce((prev, next) => prev + next, 0);

  logAnswer({
    answer,
    expected: USE_TEST_DATA ? 35_332_647 : 43_083_850,
    partNum: 2,
    taskStartedAt,
  });
};

// Export a function to run both tasks
export const runTasks = () => {
  runOne();
  runTwo();
};
