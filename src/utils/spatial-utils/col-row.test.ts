import { describe, expect, it } from 'vitest';

import { parseColRow, POINT_REGEX } from './col-row.js';

describe('POINT_REGEX', () => {
  it('should match valid point format', () => {
    expect(POINT_REGEX.test('10,5')).toBe(true);
  });

  it('should match signed point format', () => {
    expect(POINT_REGEX.test('-10,+5')).toBe(true);
    expect(POINT_REGEX.test('+3,-2')).toBe(true);
  });

  it('should not match invalid formats', () => {
    expect(POINT_REGEX.test('invalid')).toBe(false);
    expect(POINT_REGEX.test('10')).toBe(false);
    expect(POINT_REGEX.test('10,5,3')).toBe(false);
  });
});

describe('parseColRow()', () => {
  it('should copy the row and column from an object', () => {
    expect(parseColRow({ col: 5, row: 10 }, 'Point')).toEqual({
      col: 5,
      row: 10,
    });
  });

  it('should read "row,col" from a string, row first', () => {
    expect(parseColRow('10,5', 'Point')).toEqual({ col: 5, row: 10 });
    expect(parseColRow('-1,+2', 'Vector')).toEqual({ col: 2, row: -1 });
  });

  it('should read "row,col" from the description of a symbol', () => {
    expect(parseColRow(Symbol.for('7,3'), 'Point')).toEqual({ col: 3, row: 7 });
  });

  it('should name the type being built when a string cannot be parsed', () => {
    expect(() => parseColRow('nope', 'Point')).toThrow(
      'Cannot convert "nope" to Point',
    );
    expect(() => parseColRow('nope', 'Vector')).toThrow(
      'Cannot convert "nope" to Vector',
    );
  });

  it('should reject a symbol without a description', () => {
    // oxlint-disable-next-line symbol-description
    expect(() => parseColRow(Symbol(), 'Point')).toThrow(SyntaxError);
  });
});
