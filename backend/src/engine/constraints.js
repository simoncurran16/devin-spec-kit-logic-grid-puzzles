export function checkUniquenessViolation(grid, category1, item1, category2, item2, newState) {
  if (newState !== 'confirmed') {
    return null;
  }

  const currentState = grid.getCell(category1, item1, category2, item2);
  if (currentState === 'eliminated') {
    return {
      type: 'already_eliminated',
      message: `Cannot confirm ${item1}-${item2}: already eliminated`,
    };
  }

  const rowCells = grid.getRowCells(category1, item1, category2);
  const confirmedInRow = rowCells.find(
    c => c.item2 !== item2 && c.state === 'confirmed',
  );
  if (confirmedInRow) {
    return {
      type: 'row_conflict',
      message: `Cannot confirm ${item1}-${item2}: ${item1} already confirmed with ${confirmedInRow.item2}`,
    };
  }

  const colCells = grid.getColumnCells(category1, category2, item2);
  const confirmedInCol = colCells.find(
    c => c.item1 !== item1 && c.state === 'confirmed',
  );
  if (confirmedInCol) {
    return {
      type: 'column_conflict',
      message: `Cannot confirm ${item1}-${item2}: ${item2} already confirmed with ${confirmedInCol.item1}`,
    };
  }

  return null;
}

export function getRowExclusions(grid, category1, item1, category2, confirmedItem2) {
  const exclusions = [];
  const rowCells = grid.getRowCells(category1, item1, category2);
  
  for (const cell of rowCells) {
    if (cell.item2 !== confirmedItem2 && cell.state !== 'eliminated') {
      exclusions.push({
        category1,
        item1,
        category2,
        item2: cell.item2,
        state: 'eliminated',
        reason: 'row_exclusion',
      });
    }
  }
  
  return exclusions;
}

export function getColumnExclusions(grid, category1, category2, item2, confirmedItem1) {
  const exclusions = [];
  const colCells = grid.getColumnCells(category1, category2, item2);
  
  for (const cell of colCells) {
    if (cell.item1 !== confirmedItem1 && cell.state !== 'eliminated') {
      exclusions.push({
        category1,
        item1: cell.item1,
        category2,
        item2,
        state: 'eliminated',
        reason: 'column_exclusion',
      });
    }
  }
  
  return exclusions;
}

export function checkLastRemaining(grid, category1, item1, category2) {
  const rowCells = grid.getRowCells(category1, item1, category2);
  const unknownCells = rowCells.filter(c => c.state === 'unknown');
  const confirmedCells = rowCells.filter(c => c.state === 'confirmed');
  
  if (confirmedCells.length === 0 && unknownCells.length === 1) {
    return {
      category1,
      item1,
      category2,
      item2: unknownCells[0].item2,
      state: 'confirmed',
      reason: 'last_remaining_in_row',
    };
  }
  
  return null;
}

export function checkLastRemainingColumn(grid, category1, category2, item2) {
  const colCells = grid.getColumnCells(category1, category2, item2);
  const unknownCells = colCells.filter(c => c.state === 'unknown');
  const confirmedCells = colCells.filter(c => c.state === 'confirmed');
  
  if (confirmedCells.length === 0 && unknownCells.length === 1) {
    return {
      category1,
      item1: unknownCells[0].item1,
      category2,
      item2,
      state: 'confirmed',
      reason: 'last_remaining_in_column',
    };
  }
  
  return null;
}

export function isSubGridComplete(grid, category1, category2) {
  const cat1 = grid.categories.find(c => c.id === category1);
  const cat2 = grid.categories.find(c => c.id === category2);
  
  if (!cat1 || !cat2) return false;
  
  let confirmedCount = 0;
  for (const item1 of cat1.items) {
    for (const item2 of cat2.items) {
      const state = grid.getCell(category1, item1.id, category2, item2.id);
      if (state === 'confirmed') {
        confirmedCount++;
      }
    }
  }
  
  return confirmedCount === cat1.items.length;
}
