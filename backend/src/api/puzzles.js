import { Router } from 'express';
import { storage } from '../storage/index.js';
import { validatePuzzle, sanitizeId } from '../utils/validation.js';
import { logger } from '../utils/logger.js';

const puzzlesRouter = Router();

puzzlesRouter.get('/', async (_req, res) => {
  try {
    const puzzles = await storage.listPuzzles();
    res.json({ puzzles });
  } catch (err) {
    logger.error({ error: err.message }, 'list_puzzles_failed');
    res.status(500).json({ error: 'Failed to list puzzles' });
  }
});

puzzlesRouter.get('/:id', async (req, res) => {
  try {
    const id = sanitizeId(req.params.id);
    const puzzle = await storage.getPuzzle(id);
    
    if (!puzzle) {
      return res.status(404).json({ error: 'Puzzle not found' });
    }
    
    res.json({ puzzle });
  } catch (err) {
    logger.error({ id: req.params.id, error: err.message }, 'get_puzzle_failed');
    res.status(500).json({ error: 'Failed to get puzzle' });
  }
});

puzzlesRouter.post('/', async (req, res) => {
  try {
    const puzzle = req.body;
    const validation = validatePuzzle(puzzle);
    
    if (!validation.valid) {
      return res.status(400).json({ error: 'Invalid puzzle', details: validation.errors });
    }
    
    puzzle.id = sanitizeId(puzzle.id);
    puzzle.createdAt = new Date().toISOString();
    puzzle.version = '1.0.0';
    
    const saved = await storage.savePuzzle(puzzle);
    res.status(201).json({ puzzle: saved });
  } catch (err) {
    logger.error({ error: err.message }, 'create_puzzle_failed');
    res.status(500).json({ error: 'Failed to create puzzle' });
  }
});

puzzlesRouter.post('/import', async (req, res) => {
  try {
    const puzzle = req.body;
    const validation = validatePuzzle(puzzle);
    
    if (!validation.valid) {
      return res.status(400).json({ error: 'Invalid puzzle format', details: validation.errors });
    }
    
    puzzle.id = sanitizeId(puzzle.id);
    puzzle.importedAt = new Date().toISOString();
    
    const saved = await storage.savePuzzle(puzzle);
    res.status(201).json({ puzzle: saved });
  } catch (err) {
    logger.error({ error: err.message }, 'import_puzzle_failed');
    res.status(500).json({ error: 'Failed to import puzzle' });
  }
});

export { puzzlesRouter };
