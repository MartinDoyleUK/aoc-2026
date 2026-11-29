import { describe, expect, it } from 'vitest';

import { capitalise, parseLines, reverseString } from './string-utils.ts';

describe('reverseString()', () => {
  it('should reverse a simple string', () => {
    expect(reverseString('hello')).toBe('olleh');
  });

  it('should reverse a string with spaces', () => {
    expect(reverseString('hello world')).toBe('dlrow olleh');
  });

  it('should handle empty string', () => {
    expect(reverseString('')).toBe('');
  });

  it('should handle single character', () => {
    expect(reverseString('a')).toBe('a');
  });

  it('should handle palindrome', () => {
    expect(reverseString('racecar')).toBe('racecar');
  });
});

describe('capitalise()', () => {
  it('should make only the first character upper case', () => {
    expect(capitalise('first part')).toBe('First part');
    expect(capitalise('Already')).toBe('Already');
  });

  it('should return an empty string unchanged', () => {
    expect(capitalise('')).toBe('');
  });
});

describe('parseLines()', () => {
  it('should trim and filter blank lines', () => {
    const input = '  foo  \n\n  bar\n   \n';
    expect(parseLines(input)).toEqual(['foo', 'bar']);
  });

  it('should return empty array for empty string', () => {
    expect(parseLines('')).toEqual([]);
  });

  it('should keep internal spacing while trimming ends', () => {
    expect(parseLines('  foo bar  \n baz   ')).toEqual(['foo bar', 'baz']);
  });

  it('should handle Windows line endings', () => {
    expect(parseLines('foo\r\nbar\r\n')).toEqual(['foo', 'bar']);
  });

  it('should keep every line as written when trim is false', () => {
    const input = '  1 22\n333  4  \n';
    expect(parseLines(input, { trim: false })).toEqual(['  1 22', '333  4  ']);
  });

  it('should still drop blank lines when trim is false', () => {
    const input = '\n  a\n   \n\n b\n';
    expect(parseLines(input, { trim: false })).toEqual(['  a', ' b']);
  });
});
