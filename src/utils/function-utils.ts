/**
 * A function that does nothing and returns `undefined`.
 * Useful as a default callback when an optional function parameter is not provided.
 * @example
 * const handler: (() => void) | undefined = undefined;
 * (handler ?? noop)();
 */
export const noop = () => {};

type MemoizeOptions<Args> = {
  /**
   * When `true`, track how often each argument combination is requested.
   */
  countExecutions?: boolean;
  /**
   * Build the cache key yourself. Use this when the arguments hold something
   * {@link toCacheKey} cannot describe, or when a hand-written key is cheaper.
   */
  getKey?: (argsObject: Args) => string;
};

/**
 * Turn any supported value into a string that is the same for equal values and
 * different for values that differ.
 * `JSON.stringify` is not enough for this: it writes every `Set` and `Map` as
 * `{}`, drops `undefined` and functions, and cannot write a `BigInt` at all, so
 * different arguments could share one cache entry.
 *
 * Supported: strings, numbers, booleans, `bigint`, `null`, `undefined`, arrays,
 * plain objects (key order ignored), `Set` and `Map` (insertion order ignored),
 * and any object with a `toJSON()` method (such as `Point`, `Vector` or `Date`).
 * @param value - The value to describe.
 * @returns A string that identifies the value.
 * @throws TypeError for a function, a symbol, or a class instance without `toJSON()`.
 * @example
 * toCacheKey({ b: 2, a: 1 }); // => '{"a":1,"b":2}'
 * toCacheKey(new Set([2, 1])); // => 'Set{1,2}'
 * toCacheKey(10n); // => '10n'
 */
export const toCacheKey = (value: unknown): string => {
  if (value === null) {
    return 'null';
  }

  if (typeof value === 'string') {
    return JSON.stringify(value);
  }

  if (typeof value === 'bigint') {
    return `${value}n`;
  }

  if (typeof value === 'function' || typeof value === 'symbol') {
    throw new TypeError(
      `Cannot make a cache key from a ${typeof value}; pass getKey to memoize()`,
    );
  }

  if (typeof value !== 'object') {
    // number, boolean or undefined
    return String(value);
  }

  if (Array.isArray(value)) {
    return `[${value.map((item) => toCacheKey(item)).join(',')}]`;
  }

  if (value instanceof Set) {
    const members = [...value].map((member) => toCacheKey(member));
    return `Set{${members.toSorted().join(',')}}`;
  }

  if (value instanceof Map) {
    const entries = [...value].map(
      ([entryKey, entryValue]) =>
        `${toCacheKey(entryKey)}=>${toCacheKey(entryValue)}`,
    );
    return `Map{${entries.toSorted().join(',')}}`;
  }

  if ('toJSON' in value && typeof value.toJSON === 'function') {
    return toCacheKey(value.toJSON());
  }

  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new TypeError(
      `Cannot make a cache key from a ${prototype.constructor.name}; give it a toJSON() method or pass getKey to memoize()`,
    );
  }

  const record = value as Record<string, unknown>;
  const properties = Object.keys(record)
    .toSorted()
    .map(
      (propertyName) =>
        `${JSON.stringify(propertyName)}:${toCacheKey(record[propertyName])}`,
    );
  return `{${properties.join(',')}}`;
};

/**
 * Memoize a function that takes a single argument object.
 * Results are cached under a key built from the argument by {@link toCacheKey},
 * so two calls share a result only when their arguments are equal: same
 * properties (in any order), same array items, same `Set` members and `Map`
 * entries (in any order). An argument it cannot describe (a function, a symbol
 * or a class instance without `toJSON()`) throws; it never guesses.
 * @template Args - The shape of the single argument object accepted by the function.
 * @template Result - The returned type of the function.
 * @param functionToMemoize - The function whose results you want to cache. It must be pure.
 * @param options - Optional settings.
 * @param options.countExecutions - When `true`, the returned function gains a `getCounts()` method reporting how often each key was requested.
 * @param options.getKey - Build the cache key yourself instead of using {@link toCacheKey}.
 * @returns A memoized version of the function.
 * @example
 * // Basic memoization
 * const slowSquare = ({ value }: { value: number }) => value * value;
 * const memoizedSquare = memoize(slowSquare);
 * memoizedSquare({ value: 5 }); // computes and caches
 * memoizedSquare({ value: 5 }); // returns cached value
 * @example
 * // A Set in the arguments is compared by its members
 * const countRemaining = memoize(({ seen }: { seen: Set<string> }) => 10 - seen.size);
 * countRemaining({ seen: new Set(['a']) }); // => 9
 * countRemaining({ seen: new Set(['a', 'b']) }); // => 8, a different key
 * @example
 * // A hand-written key, for speed or for arguments toCacheKey cannot describe
 * const countPaths = memoize(
 *   ({ col, row }: { col: number; row: number }) => col + row,
 *   { getKey: ({ col, row }) => `${row},${col}` },
 * );
 * @example
 * // With execution counts
 * const fn = ({ n }: { n: number }) => n * 2;
 * const tracked = memoize(fn, { countExecutions: true }) as typeof fn & {
 *   getCounts: () => Map<string, number>;
 * };
 * tracked({ n: 1 });
 * tracked({ n: 1 });
 * tracked.getCounts().get('{"n":1}'); // => 2
 */
export const memoize = <Args, Result>(
  functionToMemoize: (argsObject: Args) => Result,
  options: MemoizeOptions<Args> = {},
): ((argsObject: Args) => Result) => {
  const { countExecutions = false, getKey = toCacheKey } = options;
  const resultsMap = new Map<string, Result>();
  const argumentCounts = countExecutions
    ? new Map<string, number>()
    : undefined;

  const memoized = (argsObject: Args) => {
    const cacheKey = getKey(argsObject);
    if (!resultsMap.has(cacheKey)) {
      resultsMap.set(cacheKey, functionToMemoize(argsObject));
    }

    if (argumentCounts) {
      const existingCount = argumentCounts.get(cacheKey) ?? 0;
      argumentCounts.set(cacheKey, existingCount + 1);
    }

    return resultsMap.get(cacheKey)!;
  };

  if (argumentCounts) {
    Object.assign(memoized, {
      getCounts: () => argumentCounts,
    });
  }

  return memoized;
};
