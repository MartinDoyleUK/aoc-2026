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
  const instrs = new Map<string, string[]>();
  const backrefs = new Map<string, string[]>();
  for (const line of lines) {
    const [label, instr] = line.split(' is ') as [string, string];
    const currInstructions = instrs.get(label) ?? [];
    instrs.set(label, [...currInstructions, instr]);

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

  for (const [label, instructions] of instrs.entries()) {
    if (instructions.length > 1) {
      console.log(`label ${label} has multiple instructions:
"${instructions.join('"\n"')}"
`);
    }
  }

  console.log({ backrefs });

  const onlyRefs = new Map<string, string[]>();
  const toResolve: string[] = [];
  const addUnresolved = (...labels: string[]) => {
    for (const label of labels) {
      if (!toResolve.includes(label)) {
        toResolve.push(label);
      }
      console.log(`backref for ${label} is ${backrefs.get(label)}`);
    }
  };

  // Pretending to be my own rubber duck...
  // If I lookup a label where I do not have a "proper" instruction, I must instead deduce the value from references to that label in FROM or BETWEEN instructions. My entry point will be a single lookup for an instruction-less label, which should then look up all of its backrefs. Each of these backrefs then need to be looked up. If all of these backrefs and their instructions are resolvable, then the original lookup must be resolvable. The reality is that - initially - not all of these backrefs will have resolvable instructions. This is the loop, but it's not as simple as resolving all of the references, because once you have everything resolved, you then need to calculate the missing reference.
  // Right. So. The steps.
  // 1. Lookup the first desired label
  // 2. Recurse into each of its backrefs and grab their instructions
  // Assuming no circular references (we can hope), at some point we'll end up with

  const lookup = (label: string): Coord | undefined => {
    const instr = instrs.get(label);
    console.log(`lookup('${label}')`, { label, backrefs: backrefs.get(label) });
    if (!instr) {
      console.log(`No instruction found for ${label}`);
      const thisLabelBackrefs = backrefs.get(label)!;
      onlyRefs.set(label, thisLabelBackrefs);
      addUnresolved(...thisLabelBackrefs, label);
      return undefined;
    }

    let coord: Coord | undefined = coords.get(label);
    if (coord) {
      return coord;
    }

    let match: RegExpMatchArray | null = null;
    if ((match = instr.match(RegExps.AT))) {
      // We have a direct location
      console.log(`Match AT: ${instr}`);
      const { x, y } = match.groups!;
      const xNum = Number.parseInt(x!, 10);
      const yNum = Number.parseInt(y!, 10);
      coord = { x: xNum, y: yNum };
    } else if ((match = instr.match(RegExps.FROM))) {
      // We have one path to follow
      console.log(`Match FROM: ${instr}`);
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
      console.log(`Match BETWEEN: ${instr}`);
      const { label1, label2 } = match.groups!;
      const coord1 = lookup(label1!);
      const coord2 = lookup(label2!);
      if (!coord1) {
        const currInstrs = onlyRefs.get(label1!) ?? [];
        onlyRefs.set(label1!, [...currInstrs, instr]);
      }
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
  addUnresolved('X');
  let xCoord: Coord | undefined;
  let nextToResolve: string | undefined;
  let counter = 0;
  while ((nextToResolve = toResolve.shift()) && counter++ < 20) {
    lookup(nextToResolve);
    console.log({ toResolve });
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
