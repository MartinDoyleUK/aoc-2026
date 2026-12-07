import {
  getDataForPuzzle,
  Grid,
  logAnswer,
  parseLines,
  Point,
} from '../utils/index.ts';

// Toggle this to use test or real data
const USE_TEST_DATA = true;

// Load data from files
const data = getDataForPuzzle(import.meta.url);

// Run task one
// oxlint-disable-next-line complexity
const runOne = () => {
  const taskStartedAt = performance.now();
  const dataToUse = USE_TEST_DATA ? data.TEST1 : data.REAL1;
  const lines = parseLines(dataToUse);

  const lightNeighbours = new Map<number, number[]>();
  const addNeighbours = (id: number, ...connections: number[]) => {
    const existing = lightNeighbours.get(id) ?? [];
    existing.push(...connections);
    lightNeighbours.set(id, [...new Set(existing)]);
  };
  const getNeighbours = (id: number): number[] => {
    return lightNeighbours.get(id)!;
  };

  for (const line of lines) {
    const [idStr, connectionStrs] = line.split('-') as [string, string];
    const id = Number.parseInt(idStr, 10);
    const connections = connectionStrs
      .split(',')
      .map((str) => Number.parseInt(str, 10));
    addNeighbours(id, ...connections);
    for (const connected of connections) {
      addNeighbours(connected, id);
    }
  }

  // Pick one of the corners to start at the top-left
  // Tested the data and there were only four lights with two neighbours, so we can rely on them being the corners
  const corners = lightNeighbours
    .entries()
    .filter(([, connections]) => connections.length === 2)
    .map(([lightId]) => lightId)
    .toArray();
  const topLeft = corners[1]!; // Could be any of them

  // Setup a grid and a lookup for it
  const topLeftPoint = new Point({ col: 0, row: 0 });
  const lightToGridMap = new Map<number, Point>([[topLeft, topLeftPoint]]);
  const lightsGrid = new Grid<number>([[topLeft]]);
  const addToGrid = (light: number, point: Point) => {
    if (light === undefined) {
      console.error(`undefined being set at ${point}`);
    }
    lightsGrid.set(point, light);
    lightToGridMap.set(light, point);
  };

  // Pick one of the top-left corner's neighbours and then run along one side until we hit another corner and call it the top row. Note that we've proven everything with two neighbours is a corner, we know that three-neighbour lights directly connected to should be a side. It doesn't matter which one we use. The exception is when the light in from the side is missing a neighbour connection ... we can test if this happens with the data later. After we hit the corner, change direction and continue until we've completed all of the edges.
  const toVisit = [getNeighbours(topLeft)[0]!];
  let lastVisited = topLeftPoint;
  let nextToVisit: number | undefined;
  let dir: 'R' | 'D' | 'L' | 'U' = 'R';
  while ((nextToVisit = toVisit.shift())) {
    const neighboursToVisit = getNeighbours(nextToVisit).filter(
      (neighbour) => !lightToGridMap.has(neighbour),
    );
    for (const neighbour of neighboursToVisit) {
      const numNeighbours = getNeighbours(neighbour).length;
      if (numNeighbours === 3 || numNeighbours === 2) {
        toVisit.push(neighbour);
      }
    }

    let lightPoint: Point;
    const { col: lastCol, row: lastRow } = lastVisited;
    if (dir === 'R') {
      lightPoint = new Point({ row: lastRow, col: lastCol + 1 });
    } else if (dir === 'D') {
      lightPoint = new Point({ row: lastRow + 1, col: lastCol });
    } else if (dir === 'L') {
      lightPoint = new Point({ row: lastRow, col: lastCol - 1 });
    } else {
      lightPoint = new Point({ row: lastRow - 1, col: lastCol });
    }
    addToGrid(nextToVisit, lightPoint);
    lastVisited = lightPoint;

    // Once we've completed the circle, stop
    if (lightPoint.col === 0 && lightPoint.row === 1) {
      break;
    }

    if (neighboursToVisit.length === 1) {
      dir = dir === 'R' ? 'D' : dir === 'D' ? 'L' : 'U';
    }
  }

  // Now we have all the sides, let's run through every other light to be added, making sure we have at least two neighbours already on the grid. That gives us two candidate positions, so for each one check if one is filled so we know where to place it. If we don't have all of these conditions fulfilled yet, put it back on the queue and move to the next one. If we have three or four already on the grid, we know with certainty where this one should go.
  const lightsToAdd = lightNeighbours
    .keys()
    .toArray()
    .filter((id) => !lightToGridMap.has(id));
  let nextLight: number | undefined;
  while ((nextLight = lightsToAdd.shift())) {
    const neighbourIds = getNeighbours(nextLight);
    const neighbourIdsOnGrid = neighbourIds.filter((neighbour) =>
      lightToGridMap.has(neighbour),
    );
    let newCol: number | undefined;
    let newRow: number | undefined;
    if (neighbourIdsOnGrid.length === 4 || neighbourIdsOnGrid.length === 3) {
      newCol = Math.round(
        neighbourIdsOnGrid
          .map((neighbour) => lightToGridMap.get(neighbour)!.col)
          .reduce((prev, next) => prev + next, 0) / neighbourIdsOnGrid.length,
      );
      newRow = Math.round(
        neighbourIdsOnGrid
          .map((neighbour) => lightToGridMap.get(neighbour)!.row)
          .reduce((prev, next) => prev + next, 0) / neighbourIdsOnGrid.length,
      );
      addToGrid(nextLight, new Point({ col: newCol, row: newRow }));
    } else if (neighbourIdsOnGrid.length === 2) {
      const [n1, n2] = neighbourIdsOnGrid as [number, number];
      const { col: n1col, row: n1row } = lightToGridMap.get(n1)!;
      const { col: n2col, row: n2row } = lightToGridMap.get(n2)!;
      if (n1col === n2col || n1row === n2row) {
        newCol = Math.round((n1col + n2col) / 2);
        newRow = Math.round((n1row + n2row) / 2);
        addToGrid(nextLight, new Point({ col: newCol, row: newRow }));
      } else {
        const candidate1 = new Point({ col: n1col, row: n2row });
        const candidate2 = new Point({ col: n2col, row: n1row });
        if (lightsGrid.at(candidate1) === undefined) {
          addToGrid(nextLight, candidate1);
        } else {
          addToGrid(nextLight, candidate2);
        }
      }
    } else {
      lightsToAdd.push(nextLight);
    }
  }

  const squareSide = lightsGrid.numCols;
  const middleIdx = (squareSide - 1) / 2;
  const middlePoint = new Point({ col: middleIdx, row: middleIdx });
  const lightInMiddle = lightsGrid.at(middlePoint)!;

  logAnswer({
    answer: lightInMiddle,
    expected: USE_TEST_DATA ? 6 : 499,
    partNum: 1,
    taskStartedAt,
  });
};

// Run task two
const runTwo = () => {
  const taskStartedAt = performance.now();
  const dataToUse = USE_TEST_DATA ? data.TEST2 : data.REAL2;
  const lines = parseLines(dataToUse);

  const lightNeighbours = new Map<number, number[]>();
  const addNeighbours = (id: number, ...connections: number[]) => {
    const existing = lightNeighbours.get(id) ?? [];
    existing.push(...connections);
    lightNeighbours.set(id, [...new Set(existing)]);
  };
  const getNeighbours = (id: number): number[] => {
    return lightNeighbours.get(id)!;
  };

  for (const line of lines) {
    const [idStr, connectionStrs] = line.split('-') as [string, string];
    const id = Number.parseInt(idStr, 10);
    const connections = connectionStrs
      .split(',')
      .map((str) => Number.parseInt(str, 10));
    addNeighbours(id, ...connections);
    for (const connected of connections) {
      addNeighbours(connected, id);
    }
  }

  // Pick one of the corners to start at the top-left
  // Tested the data and there were only four lights with two neighbours, so we can rely on them being the corners
  const corners = lightNeighbours
    .entries()
    .filter(([, connections]) => connections.length === 2)
    .map(([lightId]) => lightId)
    .toArray();
  const topLeft = corners[1]!; // Could be any of them

  // Setup a grid and a lookup for it
  const topLeftPoint = new Point({ col: 0, row: 0 });
  const lightToGridMap = new Map<number, Point>([[topLeft, topLeftPoint]]);
  const lightsGrid = new Grid<number>([[topLeft]]);
  const addToGrid = (light: number, point: Point) => {
    if (light === undefined) {
      console.error(`undefined being set at ${point}`);
    }
    lightsGrid.set(point, light);
    lightToGridMap.set(light, point);
  };

  // Pick one of the top-left corner's neighbours and then run along one side until we hit another corner and call it the top row. Note that we've proven everything with two neighbours is a corner, we know that three-neighbour lights directly connected to should be a side. It doesn't matter which one we use. The exception is when the light in from the side is missing a neighbour connection ... we can test if this happens with the data later. After we hit the corner, change direction and continue until we've completed all of the edges.
  const toVisit = [getNeighbours(topLeft)[0]!];
  let lastVisited = topLeftPoint;
  let nextToVisit: number | undefined;
  let dir: 'R' | 'D' | 'L' | 'U' = 'R';
  while ((nextToVisit = toVisit.shift())) {
    const neighboursToVisit = getNeighbours(nextToVisit).filter(
      (neighbour) => !lightToGridMap.has(neighbour),
    );
    for (const neighbour of neighboursToVisit) {
      const numNeighbours = getNeighbours(neighbour).length;
      if (numNeighbours === 3 || numNeighbours === 2) {
        toVisit.push(neighbour);
      }
    }

    let lightPoint: Point;
    const { col: lastCol, row: lastRow } = lastVisited;
    if (dir === 'R') {
      lightPoint = new Point({ row: lastRow, col: lastCol + 1 });
    } else if (dir === 'D') {
      lightPoint = new Point({ row: lastRow + 1, col: lastCol });
    } else if (dir === 'L') {
      lightPoint = new Point({ row: lastRow, col: lastCol - 1 });
    } else {
      lightPoint = new Point({ row: lastRow - 1, col: lastCol });
    }
    addToGrid(nextToVisit, lightPoint);
    lastVisited = lightPoint;

    // Once we've completed the circle, stop
    if (lightPoint.col === 0 && lightPoint.row === 1) {
      break;
    }

    if (neighboursToVisit.length === 1) {
      dir = dir === 'R' ? 'D' : dir === 'D' ? 'L' : 'U';
    }
  }

  // Now we have all the sides, let's run through every other light to be added, making sure we have at least two neighbours already on the grid. That gives us two candidate positions, so for each one check if one is filled so we know where to place it. If we don't have all of these conditions fulfilled yet, put it back on the queue and move to the next one. If we have three or four already on the grid, we know with certainty where this one should go.
  const lightsToAdd = lightNeighbours
    .keys()
    .toArray()
    .filter((id) => !lightToGridMap.has(id));
  let nextLight: number | undefined;
  while ((nextLight = lightsToAdd.shift())) {
    const neighbourIds = getNeighbours(nextLight);
    const neighbourIdsOnGrid = neighbourIds.filter((neighbour) =>
      lightToGridMap.has(neighbour),
    );
    let newCol: number | undefined;
    let newRow: number | undefined;
    if (neighbourIdsOnGrid.length === 4 || neighbourIdsOnGrid.length === 3) {
      newCol = Math.round(
        neighbourIdsOnGrid
          .map((neighbour) => lightToGridMap.get(neighbour)!.col)
          .reduce((prev, next) => prev + next, 0) / neighbourIdsOnGrid.length,
      );
      newRow = Math.round(
        neighbourIdsOnGrid
          .map((neighbour) => lightToGridMap.get(neighbour)!.row)
          .reduce((prev, next) => prev + next, 0) / neighbourIdsOnGrid.length,
      );
      addToGrid(nextLight, new Point({ col: newCol, row: newRow }));
    } else if (neighbourIdsOnGrid.length === 2) {
      const [n1, n2] = neighbourIdsOnGrid as [number, number];
      const { col: n1col, row: n1row } = lightToGridMap.get(n1)!;
      const { col: n2col, row: n2row } = lightToGridMap.get(n2)!;
      if (n1col === n2col || n1row === n2row) {
        newCol = Math.round((n1col + n2col) / 2);
        newRow = Math.round((n1row + n2row) / 2);
        addToGrid(nextLight, new Point({ col: newCol, row: newRow }));
      } else {
        const candidate1 = new Point({ col: n1col, row: n2row });
        const candidate2 = new Point({ col: n2col, row: n1row });
        if (lightsGrid.at(candidate1) === undefined) {
          addToGrid(nextLight, candidate1);
        } else {
          addToGrid(nextLight, candidate2);
        }
      }
    } else {
      lightsToAdd.push(nextLight);
    }
  }

  // Using testing data
  // ID1,Col11,Row20
  // ID2,Col10,Row22
  // ID3,Col12,Row20
  // ID7=Col?,Row?

  // oxlint-disable-next-line unicorn/no-array-for-each
  [1, 2, 3].forEach((id) => {
    const point = lightToGridMap.get(id)!;
    console.log(`light ${id} is at ${point}`);
  });

  logAnswer({
    answer: lines.length,
    expected: USE_TEST_DATA ? '12,22' : undefined,
    partNum: 2,
    taskStartedAt,
  });
};

// Export a function to run both tasks
export const runTasks = () => {
  runOne();
  runTwo();
};
