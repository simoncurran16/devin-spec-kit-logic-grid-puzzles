import { Router } from 'express';
import { puzzlesRouter } from './puzzles.js';
import { stateRouter } from './state.js';

const router = Router();

router.use('/puzzles', puzzlesRouter);
router.use('/state', stateRouter);

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export { router };
