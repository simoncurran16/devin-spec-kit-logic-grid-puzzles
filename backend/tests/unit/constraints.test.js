import { ConstraintEngine } from '../../src/engine/index.js';

describe('Constraints', () => {
  const samplePuzzle = {
    id: 'test',
    title: 'Test Puzzle',
    categories: [
      {
        id: 'person',
        name: 'Person',
        items: [
          { id: 'alice', name: 'Alice' },
          { id: 'bob', name: 'Bob' },
          { id: 'carol', name: 'Carol' },
        ],
      },
      {
        id: 'color',
        name: 'Color',
        items: [
          { id: 'red', name: 'Red' },
          { id: 'blue', name: 'Blue' },
          { id: 'green', name: 'Green' },
        ],
      },
    ],
    clues: [],
  };

  describe('uniqueness constraint', () => {
    test('each item can only match one item in another category', () => {
      const engine = new ConstraintEngine(samplePuzzle);
      
      engine.markCell('person', 'alice', 'color', 'red', 'confirmed');
      
      expect(engine.getCellState('person', 'alice', 'color', 'blue')).toBe('eliminated');
      expect(engine.getCellState('person', 'alice', 'color', 'green')).toBe('eliminated');
    });

    test('each item can only be matched by one item in another category', () => {
      const engine = new ConstraintEngine(samplePuzzle);
      
      engine.markCell('person', 'alice', 'color', 'red', 'confirmed');
      
      expect(engine.getCellState('person', 'bob', 'color', 'red')).toBe('eliminated');
      expect(engine.getCellState('person', 'carol', 'color', 'red')).toBe('eliminated');
    });
  });

  describe('inconsistency detection', () => {
    test('detects when trying to confirm already eliminated cell', () => {
      const engine = new ConstraintEngine(samplePuzzle);
      
      engine.markCell('person', 'alice', 'color', 'red', 'eliminated');
      const result = engine.markCell('person', 'alice', 'color', 'red', 'confirmed');
      
      expect(result.warnings.length).toBeGreaterThan(0);
    });

    test('detects when trying to confirm two cells in same row', () => {
      const engine = new ConstraintEngine(samplePuzzle);
      
      engine.markCell('person', 'alice', 'color', 'red', 'confirmed');
      const result = engine.markCell('person', 'alice', 'color', 'blue', 'confirmed');
      
      expect(result.warnings.length).toBeGreaterThan(0);
    });

    test('detects when trying to confirm two cells in same column', () => {
      const engine = new ConstraintEngine(samplePuzzle);
      
      engine.markCell('person', 'alice', 'color', 'red', 'confirmed');
      const result = engine.markCell('person', 'bob', 'color', 'red', 'confirmed');
      
      expect(result.warnings.length).toBeGreaterThan(0);
    });
  });

  describe('completion detection', () => {
    test('detects when puzzle is complete', () => {
      const engine = new ConstraintEngine(samplePuzzle);
      
      engine.markCell('person', 'alice', 'color', 'red', 'confirmed');
      engine.markCell('person', 'bob', 'color', 'blue', 'confirmed');
      engine.markCell('person', 'carol', 'color', 'green', 'confirmed');
      
      expect(engine.isComplete()).toBe(true);
    });

    test('detects when puzzle is incomplete', () => {
      const engine = new ConstraintEngine(samplePuzzle);
      
      engine.markCell('person', 'alice', 'color', 'red', 'confirmed');
      
      expect(engine.isComplete()).toBe(false);
    });
  });
});
