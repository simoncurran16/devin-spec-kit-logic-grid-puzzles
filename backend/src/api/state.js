import { Router } from 'express';
import { storage } from '../storage/index.js';
import { validateCellMark, sanitizeId } from '../utils/validation.js';
import { logger } from '../utils/logger.js';
import { ConstraintEngine } from '../engine/index.js';

const stateRouter = Router();

stateRouter.get('/:id', async (req, res) => {
  try {
    const puzzleId = sanitizeId(req.params.id);
    const puzzle = await storage.getPuzzle(puzzleId);
    
    if (!puzzle) {
      return res.status(404).json({ error: 'Puzzle not found' });
    }
    
    let state = await storage.getState(puzzleId);
    
    if (!state) {
      const engine = new ConstraintEngine(puzzle);
      state = {
        puzzleId,
        grid: engine.getGrid(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }
    
    res.json({ state });
  } catch (err) {
    logger.error({ id: req.params.id, error: err.message }, 'get_state_failed');
    res.status(500).json({ error: 'Failed to get state' });
  }
});

stateRouter.post('/:id/mark', async (req, res) => {
  try {
    const puzzleId = sanitizeId(req.params.id);
    const mark = req.body;
    
    const validation = validateCellMark(mark);
    if (!validation.valid) {
      return res.status(400).json({ error: 'Invalid mark', details: validation.errors });
    }
    
    const puzzle = await storage.getPuzzle(puzzleId);
    if (!puzzle) {
      return res.status(404).json({ error: 'Puzzle not found' });
    }
    
    let state = await storage.getState(puzzleId);
    const engine = new ConstraintEngine(puzzle);
    
    if (state) {
      engine.loadGrid(state.grid);
    }
    
    const result = engine.markCell(
      mark.category1,
      mark.item1,
      mark.category2,
      mark.item2,
      mark.state,
    );
    
    res.json({
      success: true,
      changes: result.changes,
      warnings: result.warnings,
      grid: engine.getGrid(),
    });
  } catch (err) {
    logger.error({ id: req.params.id, error: err.message }, 'mark_cell_failed');
    res.status(500).json({ error: 'Failed to mark cell' });
  }
});

stateRouter.post('/:id/save', async (req, res) => {
  try {
    const puzzleId = sanitizeId(req.params.id);
    const { grid } = req.body;
    
    if (!grid) {
      return res.status(400).json({ error: 'Grid data required' });
    }
    
    const puzzle = await storage.getPuzzle(puzzleId);
    if (!puzzle) {
      return res.status(404).json({ error: 'Puzzle not found' });
    }
    
    const state = await storage.saveState(puzzleId, { grid });
    res.json({ success: true, state });
  } catch (err) {
    logger.error({ id: req.params.id, error: err.message }, 'save_state_failed');
    res.status(500).json({ error: 'Failed to save state' });
  }
});

stateRouter.delete('/:id', async (req, res) => {
  try {
    const puzzleId = sanitizeId(req.params.id);
    const deleted = await storage.deleteState(puzzleId);
    
    if (!deleted) {
      return res.status(404).json({ error: 'State not found' });
    }
    
    res.json({ success: true });
  } catch (err) {
    logger.error({ id: req.params.id, error: err.message }, 'delete_state_failed');
    res.status(500).json({ error: 'Failed to delete state' });
  }
});

export { stateRouter };
