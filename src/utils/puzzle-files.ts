/**
 * A puzzle file and the day it belongs to.
 */
export type PuzzleFile = {
  /**
   * The two-digit day as written in the filename, e.g. `"03"`.
   */
  day: string;
  filename: string;
};

/**
 * Which puzzles to run: every day, the latest day, or one day by its number.
 */
export type WhichPuzzles = 'all' | 'latest' | number;

/**
 * Matches a puzzle file: exactly two digits and a `.js` or `.ts` extension.
 * `TEMPLATE.ts`, type declarations (`01.d.ts`) and folders do not match.
 */
export const PUZZLE_FILE_REGEX = /^(\d{2})\.(?:js|ts)$/u;

/**
 * Work out which puzzles were asked for on the command line.
 * @param argument - The first command-line argument, if any.
 * @returns `'latest'` when there is no argument, otherwise `'all'`, `'latest'` or a day number.
 * @throws Error when the argument is not `all`, `latest` or a whole number from 1 upwards.
 * @example
 * parseWhichPuzzles(undefined); // => 'latest'
 * parseWhichPuzzles('all'); // => 'all'
 * parseWhichPuzzles('5'); // => 5
 */
export const parseWhichPuzzles = (
  argument: string | undefined,
): WhichPuzzles => {
  const trimmed = argument?.trim() ?? '';
  if (trimmed === '' || trimmed === 'latest') {
    return 'latest';
  }

  if (trimmed === 'all') {
    return 'all';
  }

  const dayNumber = Number(trimmed);
  if (!Number.isSafeInteger(dayNumber) || dayNumber < 1) {
    throw new Error(
      `Must supply one of "latest", "all" or a day number (was called with "${trimmed}")`,
    );
  }

  return dayNumber;
};

/**
 * Pick the puzzle files to run from a folder listing.
 * Anything that is not a puzzle file is ignored, and the result is in day
 * order whatever order the listing came in.
 * @param filenames - The names in the puzzles folder, in any order.
 * @param whichPuzzles - Which puzzles to run.
 * @returns The chosen puzzle files, earliest day first. Empty when the folder holds no puzzles and a day was not named.
 * @throws Error when a day number is asked for and there is no file for that day.
 * @example
 * selectPuzzleFiles(['TEMPLATE.ts', '03.ts', '01.ts'], 'latest');
 * // => [{ day: '03', filename: '03.ts' }]
 * selectPuzzleFiles(['TEMPLATE.ts', '03.ts', '01.ts'], 1);
 * // => [{ day: '01', filename: '01.ts' }]
 */
export const selectPuzzleFiles = (
  filenames: readonly string[],
  whichPuzzles: WhichPuzzles,
): PuzzleFile[] => {
  // Keep only the puzzle files first, so everything being sorted has a day
  // number. Sorting the raw listing would compare NaN for the other names.
  const puzzleFiles: PuzzleFile[] = [];
  for (const filename of filenames) {
    const day = PUZZLE_FILE_REGEX.exec(filename)?.[1];
    if (day !== undefined) {
      puzzleFiles.push({ day, filename });
    }
  }

  puzzleFiles.sort((a, b) => Number(a.day) - Number(b.day));

  if (whichPuzzles === 'all') {
    return puzzleFiles;
  }

  if (whichPuzzles === 'latest') {
    return puzzleFiles.slice(-1);
  }

  // A day is found by its number, not by its position in the list, so a
  // missing day does not shift the days after it
  const requested = puzzleFiles.filter(
    ({ day }) => Number(day) === whichPuzzles,
  );
  if (requested.length === 0) {
    throw new Error(`Puzzle ${whichPuzzles} not found!`);
  }

  return requested;
};

/**
 * Work out which day a new puzzle file should be for.
 * @param filenames - The names in the puzzles folder, in any order.
 * @param requestedDay - The day asked for, if one was named.
 * @returns The day as two digits, e.g. `"04"`: the day asked for, or the day after the latest puzzle there is, or `"01"` when there are none.
 * @throws Error when the day asked for is not a whole number from 1 to 99, or already has a puzzle file.
 * @example
 * getNewDay(['TEMPLATE.ts', '01.ts', '02.ts']); // => '03'
 * getNewDay(['TEMPLATE.ts', '01.ts'], 5); // => '05'
 */
export const getNewDay = (
  filenames: readonly string[],
  requestedDay?: number,
): string => {
  const existingDays = selectPuzzleFiles(filenames, 'all').map(({ day }) =>
    Number(day),
  );

  const newDay = requestedDay ?? Math.max(0, ...existingDays) + 1;
  if (!Number.isSafeInteger(newDay) || newDay < 1 || newDay > 99) {
    throw new Error(`Day must be a whole number from 1 to 99 (was ${newDay})`);
  }

  if (existingDays.includes(newDay)) {
    throw new Error(`Day ${newDay} already has a puzzle file`);
  }

  return String(newDay).padStart(2, '0');
};
