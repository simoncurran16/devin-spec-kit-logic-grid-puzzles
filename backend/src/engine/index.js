import { Grid } from './grid.js';
import { checkUniquenessViolation, isSubGridComplete } from './constraints.js';
import { propagateConfirmation, propagateElimination, propagateTransitive, propagateEliminationTransitive } from './propagation.js';

export class ConstraintEngine {
  constructor(puzzle) {
    this.puzzle = puzzle;
    this.grid = new Grid(puzzle.categories);
  }

  getGrid() {
    return this.grid.export();
  }

  loadGrid(gridData) {
    this.grid.import(gridData);
  }

  getCellState(category1, item1, category2, item2) {
    return this.grid.getCell(category1, item1, category2, item2);
  }

  markCell(category1, item1, category2, item2, state) {
    const changes = [];
    const warnings = [];

    if (state === 'confirmed') {
      const violation = checkUniquenessViolation(this.grid, category1, item1, category2, item2, state);
      if (violation) {
        warnings.push(violation);
        return { changes, warnings };
      }
    }

    const currentState = this.grid.getCell(category1, item1, category2, item2);
    if (currentState === state) {
      return { changes, warnings };
    }

    this.grid.setCell(category1, item1, category2, item2, state);
    changes.push({
      category1,
      item1,
      category2,
      item2,
      state,
      reason: 'user_action',
    });

    if (state === 'confirmed') {
      const confirmChanges = propagateConfirmation(this.grid, category1, item1, category2, item2);
      changes.push(...confirmChanges);

      const transitiveChanges = propagateTransitive(this.grid, category1, item1, category2, item2, state);
      changes.push(...transitiveChanges);
    } else if (state === 'eliminated') {
      const elimChanges = propagateElimination(this.grid, category1, item1, category2, item2);
      changes.push(...elimChanges);

      const transitiveChanges = propagateEliminationTransitive(this.grid, category1, item1, category2, item2);
      changes.push(...transitiveChanges);
    }

    return { changes, warnings };
  }

  isComplete() {
    const subGrids = this.grid.getSubGrids();
    for (const subGrid of subGrids) {
      if (!isSubGridComplete(this.grid, subGrid.category1.id, subGrid.category2.id)) {
        return false;
      }
    }
    return true;
  }

  reset() {
    this.grid = new Grid(this.puzzle.categories);
  }
}

export { Grid } from './grid.js';
