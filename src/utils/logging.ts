import chalk from 'chalk';
import numberToWords from 'number-to-words';

import { formatNum, timeSinceStarted } from './formatters.ts';
import { capitalise } from './string-utils.ts';

type LogAnswerFunction = (args: {
  answer: unknown;
  expected?: unknown;
  partNum: PartNumber;
  taskStartedAt: number;
}) => void;

type PartNumber = 1 | 2;

// JSON.stringify cannot write a BigInt (it throws), so write those by hand
const describeExpected = (expected: unknown): string =>
  typeof expected === 'bigint' ? `${expected}` : JSON.stringify(expected);

/**
 * Log a nicely formatted heading for a given puzzle day.
 * @param args - Which day, and where it falls in the run.
 * @param args.day - The day number as a string, e.g. `"1"` or `"25"`.
 * @param args.isFirst - Whether this is the first day being logged in the current run (default `true`). Every later day gets a blank line above its heading.
 * @example
 * logPuzzleDay({ day: '03', isFirst: false });
 */
export const logPuzzleDay = ({
  day,
  isFirst = true,
}: {
  day: string;
  isFirst?: boolean;
}) => {
  const dayWords = numberToWords.toWordsOrdinal(day);

  if (!isFirst) {
    console.info('');
  }

  console.info(
    chalk.bold.green(`
Running ${dayWords} day of Advent of Code ...`),
  );
};

/**
 * Log the answer to a puzzle part along with timing information.
 * If `expected` is provided, the output will include a green check or red cross
 * depending on whether the answer matches. When `expected` is a function, it
 * is treated as a validation helper that returns `true` or `false`.
 * @param args - Details about the answer and how to validate and display it.
 * @param args.answer - The computed answer (a number, a `bigint` or any printable value).
 * @param args.expected - An expected value or a validation function.
 * @param args.partNum - The part number (1 or 2).
 * @param args.taskStartedAt - A timestamp from `performance.now()` taken before the work started.
 * @example
 * // Simple equality check
 * logAnswer({
 *   answer: 42,
 *   expected: 42,
 *   partNum: 1,
 *   taskStartedAt: performance.now(),
 * });
 * // Custom verification function
 * logAnswer({
 *   answer: 'abc',
 *   expected: (value) => typeof value === 'string' && value.length === 3,
 *   partNum: 2,
 *   taskStartedAt: performance.now(),
 * });
 */
export const logAnswer: LogAnswerFunction = ({
  answer,
  expected: expectedParameter,
  partNum,
  taskStartedAt,
}) => {
  const timeTaken = timeSinceStarted(taskStartedAt);
  const partText = `${capitalise(numberToWords.toWordsOrdinal(partNum))} part took ${timeTaken}`;
  let answerText: string;
  if (typeof answer === 'number' || typeof answer === 'bigint') {
    const formatted = formatNum(answer);
    const raw = `${answer}`;
    answerText = `Answer is ${formatted}`;
    if (formatted !== raw) {
      answerText += ` (${raw})`;
    }
  } else {
    answerText = `Answer is ${answer}`;
  }

  if (expectedParameter === undefined) {
    answerText += ' ❔';
  } else {
    let isExpected = answer === expectedParameter;
    if (typeof expectedParameter === 'function') {
      isExpected = expectedParameter(answer) === true;
    }

    let expectedDisplayValue = expectedParameter;
    if (typeof expectedParameter === 'function') {
      expectedDisplayValue = 'verify-function result';
    }

    const colourFunction = isExpected ? chalk.reset.green : chalk.reset.red;
    answerText += colourFunction(
      isExpected
        ? ' ✅'
        : ` ❌ (should equal ${describeExpected(expectedDisplayValue)})`,
    );
  }

  const messageParts = [
    chalk.bold.cyan(partText),
    '➡️ ',
    chalk.bold.yellow(answerText),
  ];
  console.info(messageParts.join(' '));
};

/**
 * Log the total time taken to run all tasks for a specific day.
 * @param args - Which day, and when it started.
 * @param args.day - The day number as a string, used for human-readable output.
 * @param args.dayStartedAt - A timestamp from `performance.now()` taken before the day started.
 * @example
 * logTime({ day: '03', dayStartedAt: performance.now() });
 */
export const logTime = ({
  day,
  dayStartedAt,
}: {
  day: string;
  dayStartedAt: number;
}) => {
  const timeTaken = timeSinceStarted(dayStartedAt);
  console.info(
    chalk.green(
      `Took ${timeTaken} to run all tasks for day ${numberToWords.toWords(day)}`,
    ),
  );
};

/**
 * Log a summary line for the complete run across all puzzles.
 * @param before - A timestamp from `performance.now()` taken before the run started.
 */
export const logComplete = (before: number) => {
  const timeTaken = timeSinceStarted(before);
  const completedMessage = ` All completed in ${timeTaken}`;
  const message = `
=== ${completedMessage} ===
`;
  console.info(message);
};

/**
 * Log a simple banner indicating that puzzle execution is starting.
 */
export const logStart = () => {
  console.info(`
=== Starting puzzle run ===`);
};

/**
 * Log an error with an optional associated `Error` object.
 * @param label - A short description of the error.
 * @param error - The error instance, if available.
 */
export const logError = (label: string, error?: Error) => {
  console.info(chalk.bold.red(label), error);
};

/**
 * Convenience wrapper around `console.info`.
 * @param args - Arguments to forward to `console.info`.
 */
export const logInfo = (...args: any[]) => {
  console.info(...args);
};
