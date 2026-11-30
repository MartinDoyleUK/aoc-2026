import fs from 'node:fs/promises';
import path from 'node:path';

import {
  logComplete,
  logError,
  logInfo,
  logPuzzleDay,
  logStart,
  logTime,
  parseWhichPuzzles,
  selectPuzzleFiles,
} from './utils/index.ts';

const HERE = import.meta.dirname;

const run = async () => {
  const whichPuzzles = parseWhichPuzzles(process.argv.at(2));

  // Find the puzzles to run
  const puzzlesPath = path.join(HERE, 'puzzles');
  const puzzleFiles = selectPuzzleFiles(
    await fs.readdir(puzzlesPath),
    whichPuzzles,
  );

  // Run through puzzles
  logStart();
  const beforeAll = performance.now();
  if (puzzleFiles.length === 0) {
    logInfo('No puzzles found. Add files like "01.ts" to src/puzzles.');
    logComplete(beforeAll);
    return;
  }

  for (const [index, { day, filename }] of puzzleFiles.entries()) {
    const { runTasks } = await import(path.join(puzzlesPath, filename));
    logPuzzleDay({ day, isFirst: index === 0 });
    const dayStartedAt = performance.now();
    await runTasks();
    logTime({ day, dayStartedAt });
  }

  // Finish up with nice message
  logComplete(beforeAll);
};

try {
  await run();
} catch (error) {
  logError('Error running program', error as Error);
  process.exitCode = 1;
}
