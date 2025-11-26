import { readFile, writeFile, readdir, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { logger } from '../utils/logger.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '..', '..', '..', 'data');
const PUZZLES_DIR = join(DATA_DIR, 'puzzles');
const STATE_DIR = join(DATA_DIR, 'state');

export class JsonFileStorage {
  async ensureDirectories() {
    if (!existsSync(PUZZLES_DIR)) {
      await mkdir(PUZZLES_DIR, { recursive: true });
    }
    if (!existsSync(STATE_DIR)) {
      await mkdir(STATE_DIR, { recursive: true });
    }
  }

  async listPuzzles() {
    await this.ensureDirectories();
    try {
      const files = await readdir(PUZZLES_DIR);
      const puzzles = [];
      
      for (const file of files) {
        if (file.endsWith('.json')) {
          try {
            const content = await readFile(join(PUZZLES_DIR, file), 'utf-8');
            const puzzle = JSON.parse(content);
            puzzles.push({
              id: puzzle.id,
              title: puzzle.title,
              description: puzzle.description,
              categoryCount: puzzle.categories?.length ?? 0,
              itemCount: puzzle.categories?.[0]?.items?.length ?? 0,
            });
          } catch (err) {
            logger.warn({ file, error: err.message }, 'failed_to_read_puzzle');
          }
        }
      }
      
      return puzzles;
    } catch (err) {
      logger.error({ error: err.message }, 'failed_to_list_puzzles');
      throw err;
    }
  }

  async getPuzzle(id) {
    await this.ensureDirectories();
    const filePath = join(PUZZLES_DIR, `${id}.json`);
    
    try {
      const content = await readFile(filePath, 'utf-8');
      return JSON.parse(content);
    } catch (err) {
      if (err.code === 'ENOENT') {
        return null;
      }
      logger.error({ id, error: err.message }, 'failed_to_get_puzzle');
      throw err;
    }
  }

  async savePuzzle(puzzle) {
    await this.ensureDirectories();
    const filePath = join(PUZZLES_DIR, `${puzzle.id}.json`);
    
    try {
      await writeFile(filePath, JSON.stringify(puzzle, null, 2), 'utf-8');
      logger.info({ id: puzzle.id }, 'puzzle_saved');
      return puzzle;
    } catch (err) {
      logger.error({ id: puzzle.id, error: err.message }, 'failed_to_save_puzzle');
      throw err;
    }
  }

  async getState(puzzleId) {
    await this.ensureDirectories();
    const filePath = join(STATE_DIR, `${puzzleId}.json`);
    
    try {
      const content = await readFile(filePath, 'utf-8');
      return JSON.parse(content);
    } catch (err) {
      if (err.code === 'ENOENT') {
        return null;
      }
      logger.error({ puzzleId, error: err.message }, 'failed_to_get_state');
      throw err;
    }
  }

  async saveState(puzzleId, state) {
    await this.ensureDirectories();
    const filePath = join(STATE_DIR, `${puzzleId}.json`);
    
    try {
      const stateWithMeta = {
        ...state,
        puzzleId,
        updatedAt: new Date().toISOString(),
      };
      await writeFile(filePath, JSON.stringify(stateWithMeta, null, 2), 'utf-8');
      logger.info({ puzzleId }, 'state_saved');
      return stateWithMeta;
    } catch (err) {
      logger.error({ puzzleId, error: err.message }, 'failed_to_save_state');
      throw err;
    }
  }

  async deleteState(puzzleId) {
    await this.ensureDirectories();
    const filePath = join(STATE_DIR, `${puzzleId}.json`);
    
    try {
      const { unlink } = await import('fs/promises');
      await unlink(filePath);
      logger.info({ puzzleId }, 'state_deleted');
      return true;
    } catch (err) {
      if (err.code === 'ENOENT') {
        return false;
      }
      logger.error({ puzzleId, error: err.message }, 'failed_to_delete_state');
      throw err;
    }
  }
}
