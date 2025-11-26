import { ConstraintEngine } from '../../src/engine/index.js';

describe('Propagation', () => {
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
      {
        id: 'house',
        name: 'House',
        items: [
          { id: 'h1', name: 'House 1' },
          { id: 'h2', name: 'House 2' },
          { id: 'h3', name: 'House 3' },
        ],
      },
    ],
    clues: [],
  };

  describe('symmetry propagation', () => {
    test('confirming A=B also confirms B=A', () => {
      const engine = new ConstraintEngine(samplePuzzle);
      
      const result = engine.markCell('person', 'alice', 'color', 'red', 'confirmed');
      
      expect(engine.getCellState('color', 'red', 'person', 'alice')).toBe('confirmed');
      expect(result.changes.length).toBeGreaterThanOrEqual(1);
    });

    test('eliminating A=B also eliminates B=A', () => {
      const engine = new ConstraintEngine(samplePuzzle);
      
      engine.markCell('person', 'alice', 'color', 'red', 'eliminated');
      
      expect(engine.getCellState('color', 'red', 'person', 'alice')).toBe('eliminated');
    });
  });

  describe('row exclusion', () => {
    test('confirming a cell eliminates other cells in same row', () => {
      const engine = new ConstraintEngine(samplePuzzle);
      
      const result = engine.markCell('person', 'alice', 'color', 'red', 'confirmed');
      
      expect(engine.getCellState('person', 'alice', 'color', 'blue')).toBe('eliminated');
      expect(engine.getCellState('person', 'alice', 'color', 'green')).toBe('eliminated');
      expect(result.changes.some(c => c.state === 'eliminated')).toBe(true);
    });
  });

  describe('column exclusion', () => {
    test('confirming a cell eliminates other cells in same column', () => {
      const engine = new ConstraintEngine(samplePuzzle);
      
      const result = engine.markCell('person', 'alice', 'color', 'red', 'confirmed');
      
      expect(engine.getCellState('person', 'bob', 'color', 'red')).toBe('eliminated');
      expect(engine.getCellState('person', 'carol', 'color', 'red')).toBe('eliminated');
      expect(result.changes.some(c => c.item1 === 'bob' || c.item2 === 'bob')).toBe(true);
    });
  });

  describe('transitive propagation', () => {
    test('if A=B confirmed and B=C confirmed, then A=C confirmed', () => {
      const engine = new ConstraintEngine(samplePuzzle);
      
      engine.markCell('person', 'alice', 'color', 'red', 'confirmed');
      engine.markCell('color', 'red', 'house', 'h1', 'confirmed');
      
      expect(engine.getCellState('person', 'alice', 'house', 'h1')).toBe('confirmed');
    });

    test('if A=B confirmed and A!=C, then B!=C', () => {
      const engine = new ConstraintEngine(samplePuzzle);
      
      engine.markCell('person', 'alice', 'color', 'red', 'confirmed');
      engine.markCell('person', 'alice', 'house', 'h1', 'eliminated');
      
      expect(engine.getCellState('color', 'red', 'house', 'h1')).toBe('eliminated');
    });
  });

  describe('last remaining deduction', () => {
    test('if all but one cell in row eliminated, confirm the remaining', () => {
      const engine = new ConstraintEngine(samplePuzzle);
      
      engine.markCell('person', 'alice', 'color', 'red', 'eliminated');
      engine.markCell('person', 'alice', 'color', 'blue', 'eliminated');
      
      expect(engine.getCellState('person', 'alice', 'color', 'green')).toBe('confirmed');
    });

    test('if all but one cell in column eliminated, confirm the remaining', () => {
      const engine = new ConstraintEngine(samplePuzzle);
      
      engine.markCell('person', 'alice', 'color', 'red', 'eliminated');
      engine.markCell('person', 'bob', 'color', 'red', 'eliminated');
      
      expect(engine.getCellState('person', 'carol', 'color', 'red')).toBe('confirmed');
    });
  });
});
