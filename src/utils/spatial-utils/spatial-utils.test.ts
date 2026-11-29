import { describe, expect, it } from 'vitest';

import { Grid } from './grid.js';
import {
  linesToCustomGrid,
  linesToNumberGrid,
  linesToStringGrid,
} from './spatial-utils.js';

describe('linesToNumberGrid()', () => {
  it('should convert lines to number grid', () => {
    const lines = ['123', '456', '789'];
    const grid = linesToNumberGrid(lines);
    expect(grid).toBeInstanceOf(Grid);
    expect(grid.numRows).toBe(3);
    expect(grid.numCols).toBe(3);
  });
});

describe('linesToStringGrid()', () => {
  it('should convert lines to string grid', () => {
    const lines = ['abc', 'def', 'ghi'];
    const grid = linesToStringGrid(lines);
    expect(grid).toBeInstanceOf(Grid);
    expect(grid.numRows).toBe(3);
    expect(grid.numCols).toBe(3);
  });
});

describe('linesToCustomGrid()', () => {
  it('should convert lines with custom transform', () => {
    const lines = ['123', '456'];
    const transform = (val: string) => Number.parseInt(val, 10) * 2;
    const grid = linesToCustomGrid(lines, transform);
    expect(grid).toBeInstanceOf(Grid);
    expect(grid.numRows).toBe(2);
  });
});
