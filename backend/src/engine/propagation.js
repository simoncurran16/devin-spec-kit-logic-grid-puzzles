import {
  getRowExclusions,
  getColumnExclusions,
  checkLastRemaining,
  checkLastRemainingColumn,
} from './constraints.js';

export function propagateConfirmation(grid, category1, item1, category2, item2) {
  const changes = [];
  const queue = [];

  const rowExclusions = getRowExclusions(grid, category1, item1, category2, item2);
  const colExclusions = getColumnExclusions(grid, category1, category2, item2, item1);
  
  queue.push(...rowExclusions, ...colExclusions);

  while (queue.length > 0) {
    const change = queue.shift();
    const currentState = grid.getCell(change.category1, change.item1, change.category2, change.item2);
    
    if (currentState === change.state) {
      continue;
    }
    
    grid.setCell(change.category1, change.item1, change.category2, change.item2, change.state);
    changes.push(change);

    if (change.state === 'eliminated') {
      const lastInRow = checkLastRemaining(grid, change.category1, change.item1, change.category2);
      if (lastInRow) {
        queue.push(lastInRow);
      }
      
      const lastInCol = checkLastRemainingColumn(grid, change.category1, change.category2, change.item2);
      if (lastInCol) {
        queue.push(lastInCol);
      }
    }

    if (change.state === 'confirmed') {
      const newRowExclusions = getRowExclusions(grid, change.category1, change.item1, change.category2, change.item2);
      const newColExclusions = getColumnExclusions(grid, change.category1, change.category2, change.item2, change.item1);
      queue.push(...newRowExclusions, ...newColExclusions);
    }
  }

  return changes;
}

export function propagateElimination(grid, category1, item1, category2, item2) {
  const changes = [];

  const lastInRow = checkLastRemaining(grid, category1, item1, category2);
  if (lastInRow) {
    const currentState = grid.getCell(lastInRow.category1, lastInRow.item1, lastInRow.category2, lastInRow.item2);
    if (currentState !== 'confirmed') {
      grid.setCell(lastInRow.category1, lastInRow.item1, lastInRow.category2, lastInRow.item2, 'confirmed');
      changes.push(lastInRow);
      
      const confirmChanges = propagateConfirmation(grid, lastInRow.category1, lastInRow.item1, lastInRow.category2, lastInRow.item2);
      changes.push(...confirmChanges);
    }
  }

  const lastInCol = checkLastRemainingColumn(grid, category1, category2, item2);
  if (lastInCol) {
    const currentState = grid.getCell(lastInCol.category1, lastInCol.item1, lastInCol.category2, lastInCol.item2);
    if (currentState !== 'confirmed') {
      grid.setCell(lastInCol.category1, lastInCol.item1, lastInCol.category2, lastInCol.item2, 'confirmed');
      changes.push(lastInCol);
      
      const confirmChanges = propagateConfirmation(grid, lastInCol.category1, lastInCol.item1, lastInCol.category2, lastInCol.item2);
      changes.push(...confirmChanges);
    }
  }

  return changes;
}

export function propagateTransitive(grid, category1, item1, category2, item2, state) {
  const changes = [];
  
  if (state !== 'confirmed' && state !== 'eliminated') {
    return changes;
  }

  for (const category3 of grid.categories) {
    if (category3.id === category1 || category3.id === category2) {
      continue;
    }

    for (const item3 of category3.items) {
      const state13 = grid.getCell(category1, item1, category3.id, item3.id);
      const state23 = grid.getCell(category2, item2, category3.id, item3.id);

      if (state === 'confirmed') {
        if (state13 === 'confirmed' && state23 !== 'confirmed') {
          grid.setCell(category2, item2, category3.id, item3.id, 'confirmed');
          changes.push({
            category1: category2,
            item1: item2,
            category2: category3.id,
            item2: item3.id,
            state: 'confirmed',
            reason: 'transitive_confirmation',
          });
          const confirmChanges = propagateConfirmation(grid, category2, item2, category3.id, item3.id);
          changes.push(...confirmChanges);
        }

        if (state23 === 'confirmed' && state13 !== 'confirmed') {
          grid.setCell(category1, item1, category3.id, item3.id, 'confirmed');
          changes.push({
            category1,
            item1,
            category2: category3.id,
            item2: item3.id,
            state: 'confirmed',
            reason: 'transitive_confirmation',
          });
          const confirmChanges = propagateConfirmation(grid, category1, item1, category3.id, item3.id);
          changes.push(...confirmChanges);
        }

        if (state13 === 'eliminated' && state23 === 'unknown') {
          grid.setCell(category2, item2, category3.id, item3.id, 'eliminated');
          changes.push({
            category1: category2,
            item1: item2,
            category2: category3.id,
            item2: item3.id,
            state: 'eliminated',
            reason: 'transitive_elimination',
          });
        }

        if (state23 === 'eliminated' && state13 === 'unknown') {
          grid.setCell(category1, item1, category3.id, item3.id, 'eliminated');
          changes.push({
            category1,
            item1,
            category2: category3.id,
            item2: item3.id,
            state: 'eliminated',
            reason: 'transitive_elimination',
          });
        }
      }
    }
  }

  return changes;
}

export function propagateEliminationTransitive(grid, category1, item1, category2, item2) {
  const changes = [];

  for (const category3 of grid.categories) {
    if (category3.id === category1 || category3.id === category2) {
      continue;
    }

    for (const item3 of category3.items) {
      const state13 = grid.getCell(category1, item1, category3.id, item3.id);
      const state23 = grid.getCell(category2, item2, category3.id, item3.id);

      if (state13 === 'confirmed' && state23 === 'unknown') {
        grid.setCell(category2, item2, category3.id, item3.id, 'eliminated');
        changes.push({
          category1: category2,
          item1: item2,
          category2: category3.id,
          item2: item3.id,
          state: 'eliminated',
          reason: 'transitive_elimination',
        });
      }

      if (state23 === 'confirmed' && state13 === 'unknown') {
        grid.setCell(category1, item1, category3.id, item3.id, 'eliminated');
        changes.push({
          category1,
          item1,
          category2: category3.id,
          item2: item3.id,
          state: 'eliminated',
          reason: 'transitive_elimination',
        });
      }
    }
  }

  return changes;
}
