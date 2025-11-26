let currentPuzzle = null;
let currentGrid = null;
let isDirty = false;

export function setPuzzle(puzzle) {
  currentPuzzle = puzzle;
  isDirty = false;
}

export function getPuzzle() {
  return currentPuzzle;
}

export function setGrid(grid) {
  currentGrid = grid;
}

export function getGrid() {
  return currentGrid;
}

export function markDirty() {
  isDirty = true;
}

export function markClean() {
  isDirty = false;
}

export function isDirtyState() {
  return isDirty;
}

export function getCellState(category1, item1, category2, item2) {
  if (!currentGrid) return 'unknown';
  
  const key = makeCellKey(category1, item1, category2, item2);
  return currentGrid[key] || 'unknown';
}

export function updateCellState(category1, item1, category2, item2, state) {
  if (!currentGrid) {
    currentGrid = {};
  }
  
  const key = makeCellKey(category1, item1, category2, item2);
  currentGrid[key] = state;
  isDirty = true;
}

export function applyChanges(changes) {
  if (!currentGrid) {
    currentGrid = {};
  }
  
  for (const change of changes) {
    const key = makeCellKey(change.category1, change.item1, change.category2, change.item2);
    currentGrid[key] = change.state;
  }
  isDirty = true;
}

function makeCellKey(category1, item1, category2, item2) {
  const sorted = [[category1, item1], [category2, item2]].sort((a, b) => {
    if (a[0] < b[0]) return -1;
    if (a[0] > b[0]) return 1;
    if (a[1] < b[1]) return -1;
    if (a[1] > b[1]) return 1;
    return 0;
  });
  return `${sorted[0][0]}:${sorted[0][1]}|${sorted[1][0]}:${sorted[1][1]}`;
}

export function reset() {
  currentPuzzle = null;
  currentGrid = null;
  isDirty = false;
}
