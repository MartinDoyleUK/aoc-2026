import { getDataForPuzzle, logAnswer, parseLines } from '../utils/index.ts';

type Coord = { x: number; y: number };

// Toggle this to use test or real data
const USE_TEST_DATA = false;

// Load data from files
const data = getDataForPuzzle(import.meta.url);

// Regular expressions
const RegExps = {
  AT: /^at (?<x>\d+),(?<y>\d+)$/u,
  FROM: /^(?<fromX>[+-]\d+),(?<fromY>[+-]\d+) from (?<fromLabel>[A-Z]+)$/u,
  BETWEEN: /^between (?<label1>[A-Z]+) and (?<label2>[A-Z]+)$/u,
};

// Run task one
const runOne = () => {
  const taskStartedAt = performance.now();
  const dataToUse = USE_TEST_DATA ? data.TEST1 : data.REAL1;
  const lines = parseLines(dataToUse);

  const coords = new Map<string, Coord>();
  const instrs = new Map<string, string>();
  for (const line of lines) {
    // Store the instruction
    const [label, instr] = line.split(' is ') as [string, string];
    instrs.set(label, instr);
  }

  const lookup = (label: string): Coord => {
    const instr = instrs.get(label)!;

    let coord: Coord | undefined = coords.get(label);
    if (coord) {
      return coord;
    }

    let match: RegExpMatchArray | null = null;
    if ((match = instr.match(RegExps.AT))) {
      // We have a direct location
      const { x, y } = match.groups!;
      const xNum = Number.parseInt(x!, 10);
      const yNum = Number.parseInt(y!, 10);
      coord = { x: xNum, y: yNum };
    } else if ((match = instr.match(RegExps.FROM))) {
      // We have one path to follow
      const { fromX, fromY, fromLabel } = match.groups!;
      const { x, y } = lookup(fromLabel!);
      const fromXnum = Number.parseInt(fromX!, 10);
      const fromYnum = Number.parseInt(fromY!, 10);
      coord = { x: x + fromXnum, y: y + fromYnum };
    } else if ((match = instr.match(RegExps.BETWEEN))) {
      // We have two paths to follow
      const { label1, label2 } = match.groups!;
      const coord1 = lookup(label1!);
      const coord2 = lookup(label2!);
      coord = { x: (coord1.x + coord2.x) / 2, y: (coord1.y + coord2.y) / 2 };
    } else {
      throw new Error(`Invalid instruction for label ${label}: ${instr}`);
    }

    coords.set(label, coord);
    return coord;
  };

  const shovelCoord = lookup('SHOVEL');

  logAnswer({
    answer: `${shovelCoord.x},${shovelCoord.y}`,
    expected: USE_TEST_DATA ? '10185,13797' : '16465,19237',
    partNum: 1,
    taskStartedAt,
  });
};

// Run task two
const runTwo = () => {
  const taskStartedAt = performance.now();
  const dataToUse = USE_TEST_DATA ? data.TEST2 : data.REAL2;
  const lines = parseLines(dataToUse);

  const coords = new Map<string, Coord>();
  const instrs = new Map<string, string>();
  const backrefs = new Map<string, string[]>();
  for (const line of lines) {
    const [label, instr] = line.split(' is ') as [string, string];
    instrs.set(label, instr);

    // Store the backrefs
    const fromMatch = instr.match(RegExps.FROM);
    const betweenMatch = instr.match(RegExps.BETWEEN);
    if (fromMatch) {
      const from = fromMatch.groups!['fromLabel']!;
      const currBackrefs = backrefs.get(from) ?? [];
      backrefs.set(from, [...currBackrefs, label]);
    } else if (betweenMatch) {
      const label1 = betweenMatch.groups!['label1']!;
      const label2 = betweenMatch.groups!['label2']!;
      const currBackrefs1 = backrefs.get(label1) ?? [];
      backrefs.set(label1, [...currBackrefs1, label]);
      const currBackrefs2 = backrefs.get(label2) ?? [];
      backrefs.set(label2, [...currBackrefs2, label]);
    }
  }

  const onlyRefs = new Map<string, string[]>();
  const toResolve: string[] = [];
  const lookup = (label: string): Coord | undefined => {
    const instr = instrs.get(label);
    if (!instr) {
      console.log(`No instruction found for ${label}`);
      const thisLabelBackrefs = backrefs.get(label)!;
      onlyRefs.set(label, thisLabelBackrefs);
      toResolve.push(...thisLabelBackrefs, label);
      return undefined;
    }

    let coord: Coord | undefined = coords.get(label);
    if (coord) {
      return coord;
    }

    let match: RegExpMatchArray | null = null;
    if ((match = instr.match(RegExps.AT))) {
      // We have a direct location
      const { x, y } = match.groups!;
      const xNum = Number.parseInt(x!, 10);
      const yNum = Number.parseInt(y!, 10);
      coord = { x: xNum, y: yNum };
    } else if ((match = instr.match(RegExps.FROM))) {
      // We have one path to follow
      const { fromX, fromY, fromLabel } = match.groups!;
      const fromCoord = lookup(fromLabel!);
      if (fromCoord) {
        const fromXnum = Number.parseInt(fromX!, 10);
        const fromYnum = Number.parseInt(fromY!, 10);
        coord = { x: fromCoord.x + fromXnum, y: fromCoord.y + fromYnum };
      } else {
        const currInstrs = onlyRefs.get(label) ?? [];
        onlyRefs.set(label, [...currInstrs, instr]);
      }
    } else if ((match = instr.match(RegExps.BETWEEN))) {
      // We have two paths to follow
      const { label1, label2 } = match.groups!;
      const coord1 = lookup(label1!);
      if (!coord1) {
        const currInstrs = onlyRefs.get(label1!) ?? [];
        onlyRefs.set(label1!, [...currInstrs, instr]);
      }
      const coord2 = lookup(label2!);
      if (!coord2) {
        const currInstrs = onlyRefs.get(label2!) ?? [];
        onlyRefs.set(label2!, [...currInstrs, instr]);
      }
      if (coord1 && coord2) {
        coord = { x: (coord1.x + coord2.x) / 2, y: (coord1.y + coord2.y) / 2 };
      }
    } else {
      throw new Error(`Invalid instruction for label ${label}: ${instr}`);
    }

    if (coord) {
      coords.set(label, coord);
    }

    return coord;
  };

  // From the data: RHTC is between QNCRK and X
  toResolve.push('X');
  let xCoord: Coord | undefined;
  let nextToResolve: string | undefined;
  while ((nextToResolve = toResolve.shift())) {
    lookup(nextToResolve);
  }

  // console.log({ onlyRefs, toResolve });

  logAnswer({
    answer: `${xCoord!.x},${xCoord!.y}`,
    expected: USE_TEST_DATA ? undefined : undefined,
    partNum: 2,
    taskStartedAt,
  });
};

// Export a function to run both tasks
export const runTasks = () => {
  runOne();
  runTwo();
};
