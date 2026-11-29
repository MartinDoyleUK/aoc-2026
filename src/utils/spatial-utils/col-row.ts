import { type ColRow } from './spatial-types.ts';

/**
 * Regular expression for coordinates in `"row,col"` format.
 * Accepts optional leading `+`/`-` signs for both row and column, e.g.:
 * `"0,0"`, `"-1,+2"`, `"+3,-4"`.
 */
export const POINT_REGEX = /^([+-]?\d+),([+-]?\d+)$/u;

/**
 * Read a row and column from any of the forms `Point` and `Vector` accept:
 * a `{ row, col }` object, a `"row,col"` string, or `Symbol.for('row,col')`.
 * @param params - The coordinates in one of the three forms.
 * @param typeName - The name of the type being built, used in error messages.
 * @returns The row and column as numbers.
 * @throws SyntaxError when a string or symbol cannot be parsed.
 * @example
 * parseColRow('3,-4', 'Point'); // => { col: -4, row: 3 }
 */
export const parseColRow = (
  params: ColRow | string | symbol,
  typeName: string,
): ColRow => {
  if (typeof params === 'object') {
    return { col: params.col, row: params.row };
  }

  const text = typeof params === 'symbol' ? params.description : params;
  if (text === undefined) {
    throw new SyntaxError(`Supplied Symbol has no description`);
  }

  const match = POINT_REGEX.exec(text);
  if (match === null) {
    throw new SyntaxError(`Cannot convert "${text}" to ${typeName}`);
  }

  return { col: Number(match[2]), row: Number(match[1]) };
};
