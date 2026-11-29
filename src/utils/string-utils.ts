/**
 * Reverse the characters in a string.
 * @param input - The string to reverse.
 * @returns The reversed string.
 * @example
 * reverseString('abc'); // => 'cba'
 */
export const reverseString = (input: string): string => {
  let reversed = '';
  for (let index = input.length - 1; index >= 0; index--) {
    reversed += input.charAt(index);
  }

  return reversed;
};

/**
 * Make the first character of a string upper case and leave the rest alone.
 * @param input - The string to capitalise.
 * @returns The string with an upper-case first character.
 * @example
 * capitalise('first part'); // => 'First part'
 */
export const capitalise = (input: string): string =>
  input.charAt(0).toUpperCase() + input.slice(1);

type ParseLinesOptions = {
  /**
   * `true` (the default) removes the whitespace at both ends of every line.
   * `false` keeps each line exactly as written, for inputs where leading
   * spaces or column positions matter.
   */
  trim?: boolean;
};

/**
 * Split a multi-line string into its non-blank lines.
 * Handles both Unix (\n) and Windows (\r\n) line endings. A line holding only
 * whitespace counts as blank and is always dropped.
 * @param input - The raw input string.
 * @param options - Optional settings.
 * @param options.trim - Whether to trim each line (default `true`). Pass `false` when the spacing inside the input is part of the data.
 * @returns The non-blank lines, in order.
 * @example
 * parseLines('  foo  \n\n  bar  '); // => ['foo', 'bar']
 * parseLines('  foo  \r\n\r\n  bar  '); // => ['foo', 'bar']
 * @example
 * // Columns matter, so keep the spacing
 * parseLines('  1 22\n333  4\n', { trim: false }); // => ['  1 22', '333  4']
 */
export const parseLines = (
  input: string,
  { trim = true }: ParseLinesOptions = {},
): string[] =>
  input
    .split(/\r?\n/u)
    .filter((line) => line.trim().length > 0)
    .map((line) => (trim ? line.trim() : line));
