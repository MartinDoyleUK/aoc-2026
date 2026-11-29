import fs from 'node:fs/promises';
import path from 'node:path';

import { getNewDay, logError, logInfo } from './utils/index.ts';

// Sets up a new day: `pnpm new-day` for the next day, `pnpm new-day 7` for day 7.
// It copies the puzzle template and the inputs template, and never overwrites.

const ROOT = path.resolve(import.meta.dirname, '..');
const PUZZLES_PATH = path.join(ROOT, 'src', 'puzzles');
const INPUTS_PATH = path.join(ROOT, 'inputs');

const createDay = async () => {
  const dayArgument = process.argv.at(2)?.trim();
  const requestedDay = dayArgument ? Number(dayArgument) : undefined;
  const day = getNewDay(await fs.readdir(PUZZLES_PATH), requestedDay);

  const puzzlePath = path.join(PUZZLES_PATH, `${day}.ts`);
  const inputsPath = path.join(INPUTS_PATH, day);

  // errorOnExist with force off makes the copy fail rather than overwrite
  const copyOptions = { errorOnExist: true, force: false, recursive: true };
  await fs.cp(path.join(INPUTS_PATH, 'TEMPLATE'), inputsPath, copyOptions);
  await fs.cp(path.join(PUZZLES_PATH, 'TEMPLATE.ts'), puzzlePath, copyOptions);

  logInfo(`Day ${day} is ready:`);
  logInfo(`  ${path.relative(ROOT, puzzlePath)}`);
  logInfo(
    `  ${path.relative(ROOT, inputsPath)}/ (paste in the input and the examples)`,
  );
  logInfo(`Run "pnpm dev" to start on it.`);
};

try {
  await createDay();
} catch (error) {
  logError('Could not set up the new day:', error as Error);
  process.exitCode = 1;
}
