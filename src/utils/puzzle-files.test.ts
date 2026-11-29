import { describe, expect, it } from 'vitest';

import {
  parseWhichPuzzles,
  PUZZLE_FILE_REGEX,
  selectPuzzleFiles,
} from './puzzle-files.js';

describe('PUZZLE_FILE_REGEX', () => {
  it('should match a two-digit day with a .js or .ts extension', () => {
    expect(PUZZLE_FILE_REGEX.test('01.js')).toBe(true);
    expect(PUZZLE_FILE_REGEX.test('12.ts')).toBe(true);
  });

  it('should not match anything else in the puzzles folder', () => {
    expect(PUZZLE_FILE_REGEX.test('TEMPLATE.js')).toBe(false);
    expect(PUZZLE_FILE_REGEX.test('01.d.ts')).toBe(false);
    expect(PUZZLE_FILE_REGEX.test('01.js.map')).toBe(false);
    expect(PUZZLE_FILE_REGEX.test('1.js')).toBe(false);
    expect(PUZZLE_FILE_REGEX.test('puzzle-helpers')).toBe(false);
  });
});

describe('parseWhichPuzzles()', () => {
  it('should default to the latest puzzle when there is no argument', () => {
    expect(parseWhichPuzzles(undefined)).toBe('latest');
    expect(parseWhichPuzzles('')).toBe('latest');
    expect(parseWhichPuzzles('   ')).toBe('latest');
  });

  it('should accept "all" and "latest"', () => {
    expect(parseWhichPuzzles('all')).toBe('all');
    expect(parseWhichPuzzles('latest')).toBe('latest');
    expect(parseWhichPuzzles(' all ')).toBe('all');
  });

  it('should accept any day number from 1 upwards', () => {
    expect(parseWhichPuzzles('1')).toBe(1);
    expect(parseWhichPuzzles('05')).toBe(5);
    expect(parseWhichPuzzles('25')).toBe(25);
  });

  it('should reject anything else, naming what it was given', () => {
    expect(() => parseWhichPuzzles('abc')).toThrow('was called with "abc"');
    expect(() => parseWhichPuzzles('0')).toThrow();
    expect(() => parseWhichPuzzles('-3')).toThrow();
    expect(() => parseWhichPuzzles('2.5')).toThrow();
  });
});

describe('selectPuzzleFiles()', () => {
  // As the build writes them, deliberately out of order and with a gap at day 2
  const listing = [
    'puzzle-helpers',
    'TEMPLATE.js',
    '12.js',
    '03.js',
    'TEMPLATE.d.ts',
    '03.d.ts',
    '01.js',
    '10.js',
  ];

  it('should return every puzzle in day order for "all"', () => {
    expect(selectPuzzleFiles(listing, 'all')).toEqual([
      { day: '01', filename: '01.js' },
      { day: '03', filename: '03.js' },
      { day: '10', filename: '10.js' },
      { day: '12', filename: '12.js' },
    ]);
  });

  it('should return the highest day for "latest", whatever the listing order', () => {
    expect(selectPuzzleFiles(listing, 'latest')).toEqual([
      { day: '12', filename: '12.js' },
    ]);
    expect(selectPuzzleFiles(listing.toReversed(), 'latest')).toEqual([
      { day: '12', filename: '12.js' },
    ]);
  });

  it('should find a day by its number, not by its position', () => {
    // Day 3 is the second file; asking for 3 must not return day 10
    expect(selectPuzzleFiles(listing, 3)).toEqual([
      { day: '03', filename: '03.js' },
    ]);
  });

  it('should say so when the day asked for has no file', () => {
    expect(() => selectPuzzleFiles(listing, 2)).toThrow('Puzzle 2 not found!');
    expect(() => selectPuzzleFiles(listing, 13)).toThrow(
      'Puzzle 13 not found!',
    );
  });

  it('should return nothing when the folder holds no puzzles', () => {
    expect(selectPuzzleFiles(['TEMPLATE.js'], 'all')).toEqual([]);
    expect(selectPuzzleFiles(['TEMPLATE.js'], 'latest')).toEqual([]);
  });
});
