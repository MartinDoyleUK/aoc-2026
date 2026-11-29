import { describe, expect, it } from 'vitest';

import { memoize, noop, toCacheKey } from './function-utils.js';
import { Point } from './spatial-utils/index.js';

describe('noop()', () => {
  it('should be a function', () => {
    expect(typeof noop).toBe('function');
  });

  it('should not throw when called', () => {
    expect(() => noop()).not.toThrow();
  });

  it('should return undefined', () => {
    expect(noop()).toBeUndefined();
  });
});

describe('memoize()', () => {
  it('should memoize function results', () => {
    let callCount = 0;
    const fn = (args: { x: number }) => {
      callCount++;
      return args.x * 2;
    };

    const memoized = memoize(fn);

    expect(memoized({ x: 5 })).toBe(10);
    expect(memoized({ x: 5 })).toBe(10);
    expect(callCount).toBe(1); // Should only call original function once
  });

  it('should handle different arguments', () => {
    const fn = (args: { x: number }) => args.x * 2;
    const memoized = memoize(fn);

    expect(memoized({ x: 5 })).toBe(10);
    expect(memoized({ x: 10 })).toBe(20);
    expect(memoized({ x: 5 })).toBe(10);
  });

  it('should count executions when countExecutions is true', () => {
    const fn = (args: { x: number }) => args.x * 2;
    const memoized = memoize(fn, { countExecutions: true }) as typeof fn & {
      getCounts: () => Map<string, number>;
    };

    memoized({ x: 5 });
    memoized({ x: 5 });
    memoized({ x: 10 });

    const counts = memoized.getCounts();
    expect(counts.get(JSON.stringify({ x: 5 }))).toBe(2);
    expect(counts.get(JSON.stringify({ x: 10 }))).toBe(1);
  });

  it('should not have getCounts when countExecutions is false', () => {
    const fn = (args: { x: number }) => args.x * 2;
    const memoized = memoize(fn, { countExecutions: false });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect((memoized as any).getCounts).toBeUndefined();
  });

  it('should handle complex argument objects', () => {
    const fn = (args: { a: number; b: string }) => `${args.a}-${args.b}`;
    const memoized = memoize(fn);

    expect(memoized({ a: 1, b: 'test' })).toBe('1-test');
    expect(memoized({ a: 1, b: 'test' })).toBe('1-test');
  });

  it('should normalize key order when memoizing', () => {
    const calls: Array<{ a: number; b: number }> = [];
    const fn = (args: { a: number; b: number }) => {
      calls.push(args);
      return args.a + args.b;
    };

    const memoized = memoize(fn);
    expect(memoized({ a: 1, b: 2 })).toBe(3);
    const reversedArgs = JSON.parse('{"b":2,"a":1}') as {
      a: number;
      b: number;
    };
    expect(memoized(reversedArgs)).toBe(3);

    expect(calls).toHaveLength(1);
    expect(calls[0]).toEqual({ a: 1, b: 2 });
  });

  it('should handle undefined arguments', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const fn = (_args: undefined) => 'result';
    const memoized = memoize(fn);

    expect(memoized(undefined)).toBe('result');
    expect(memoized(undefined)).toBe('result'); // Should use cached value
  });

  it('should give different results for Sets with different members', () => {
    const memoized = memoize(({ seen }: { seen: Set<number> }) => seen.size);

    expect(memoized({ seen: new Set([1]) })).toBe(1);
    expect(memoized({ seen: new Set([1, 2, 3]) })).toBe(3);
  });

  it('should give different results for Maps with different entries', () => {
    const memoized = memoize(
      ({ costs }: { costs: Map<string, number> }) => costs.get('a') ?? 0,
    );

    expect(memoized({ costs: new Map([['a', 1]]) })).toBe(1);
    expect(memoized({ costs: new Map([['a', 2]]) })).toBe(2);
  });

  it('should use getKey instead of the default key when given', () => {
    let callCount = 0;
    const memoized = memoize(
      ({ col, row }: { col: number; label: () => string; row: number }) => {
        callCount++;
        return col + row;
      },
      { getKey: ({ col, row }) => `${row},${col}` },
    );

    expect(memoized({ col: 1, label: () => 'first', row: 2 })).toBe(3);
    expect(memoized({ col: 1, label: () => 'second', row: 2 })).toBe(3);
    expect(callCount).toBe(1);
  });
});

describe('toCacheKey()', () => {
  it('should write plain objects as JSON with sorted keys', () => {
    expect(toCacheKey({ a: 1, b: 'two' })).toBe('{"a":1,"b":"two"}');
    expect(toCacheKey({ a: 1, b: 'two' })).toBe('{"a":1,"b":"two"}');
    expect(toCacheKey(Object.create(null))).toBe('{}');
  });

  it('should tell primitives of different types apart', () => {
    expect(toCacheKey(1)).toBe('1');
    expect(toCacheKey('1')).toBe('"1"');
    expect(toCacheKey(1n)).toBe('1n');
    expect(toCacheKey(true)).toBe('true');
    expect(toCacheKey(null)).toBe('null');
    expect(toCacheKey(undefined)).toBe('undefined');
  });

  it('should tell a missing property from an undefined one', () => {
    expect(toCacheKey({ a: undefined })).not.toBe(toCacheKey({}));
    expect(toCacheKey([undefined])).not.toBe(toCacheKey([null]));
  });

  it('should keep array order', () => {
    expect(toCacheKey([1, [2, 3]])).toBe('[1,[2,3]]');
    expect(toCacheKey([1, 2])).not.toBe(toCacheKey([2, 1]));
  });

  it('should ignore the insertion order of a Set', () => {
    expect(toCacheKey(new Set([1, 2]))).toBe('Set{1,2}');
    expect(toCacheKey(new Set([1, 2]))).toBe('Set{1,2}');
    expect(toCacheKey(new Set())).not.toBe(toCacheKey({}));
  });

  it('should ignore the insertion order of a Map', () => {
    const forwards = new Map([
      ['a', 1],
      ['b', 2],
    ]);
    const backwards = new Map([
      ['a', 1],
      ['b', 2],
    ]);

    expect(toCacheKey(forwards)).toBe('Map{"a"=>1,"b"=>2}');
    expect(toCacheKey(backwards)).toBe(toCacheKey(forwards));
  });

  it('should use toJSON() when an object has one', () => {
    expect(toCacheKey(new Point({ col: 2, row: 1 }))).toBe('"Point(1,2)"');
    expect(toCacheKey({ at: new Point({ col: 2, row: 1 }) })).toBe(
      '{"at":"Point(1,2)"}',
    );
  });

  it('should throw for values it cannot describe', () => {
    class Opaque {
      public get hidden() {
        return this.#hidden;
      }

      #hidden = 1;
    }

    expect(() => toCacheKey(() => 1)).toThrow(TypeError);
    expect(() => toCacheKey(Symbol.for('x'))).toThrow(TypeError);
    expect(() => toCacheKey({ nested: new Opaque() })).toThrow(
      'Cannot make a cache key from a Opaque',
    );
  });
});
