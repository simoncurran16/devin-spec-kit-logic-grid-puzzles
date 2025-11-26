import { Grid } from '../../src/engine/grid.js';

describe('Grid', () => {
  const sampleCategories = [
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
  ];

  describe('initialization', () => {
    test('creates grid with all cells as unknown', () => {
      const grid = new Grid(sampleCategories);
      
      expect(grid.getCell('person', 'alice', 'color', 'red')).toBe('unknown');
      expect(grid.getCell('person', 'bob', 'house', 'h2')).toBe('unknown');
    });

    test('creates correct number of sub-grids', () => {
      const grid = new Grid(sampleCategories);
      const subGrids = grid.getSubGrids();
      
      expect(subGrids.length).toBe(3);
    });
  });

  describe('cell operations', () => {
    test('sets cell state to confirmed', () => {
      const grid = new Grid(sampleCategories);
      
      grid.setCell('person', 'alice', 'color', 'red', 'confirmed');
      
      expect(grid.getCell('person', 'alice', 'color', 'red')).toBe('confirmed');
    });

    test('sets cell state to eliminated', () => {
      const grid = new Grid(sampleCategories);
      
      grid.setCell('person', 'alice', 'color', 'red', 'eliminated');
      
      expect(grid.getCell('person', 'alice', 'color', 'red')).toBe('eliminated');
    });

    test('resets cell state to unknown', () => {
      const grid = new Grid(sampleCategories);
      
      grid.setCell('person', 'alice', 'color', 'red', 'confirmed');
      grid.setCell('person', 'alice', 'color', 'red', 'unknown');
      
      expect(grid.getCell('person', 'alice', 'color', 'red')).toBe('unknown');
    });

    test('cell access is symmetric', () => {
      const grid = new Grid(sampleCategories);
      
      grid.setCell('person', 'alice', 'color', 'red', 'confirmed');
      
      expect(grid.getCell('color', 'red', 'person', 'alice')).toBe('confirmed');
    });
  });

  describe('state cycling', () => {
    test('cycles from unknown to confirmed', () => {
      const grid = new Grid(sampleCategories);
      
      const newState = grid.cycleCell('person', 'alice', 'color', 'red');
      
      expect(newState).toBe('confirmed');
      expect(grid.getCell('person', 'alice', 'color', 'red')).toBe('confirmed');
    });

    test('cycles from confirmed to eliminated', () => {
      const grid = new Grid(sampleCategories);
      grid.setCell('person', 'alice', 'color', 'red', 'confirmed');
      
      const newState = grid.cycleCell('person', 'alice', 'color', 'red');
      
      expect(newState).toBe('eliminated');
    });

    test('cycles from eliminated to unknown', () => {
      const grid = new Grid(sampleCategories);
      grid.setCell('person', 'alice', 'color', 'red', 'eliminated');
      
      const newState = grid.cycleCell('person', 'alice', 'color', 'red');
      
      expect(newState).toBe('unknown');
    });
  });

  describe('serialization', () => {
    test('exports grid state', () => {
      const grid = new Grid(sampleCategories);
      grid.setCell('person', 'alice', 'color', 'red', 'confirmed');
      grid.setCell('person', 'bob', 'house', 'h1', 'eliminated');
      
      const exported = grid.export();
      
      expect(typeof exported).toBe('object');
      expect(Object.keys(exported).length).toBeGreaterThan(0);
    });

    test('imports grid state', () => {
      const grid1 = new Grid(sampleCategories);
      grid1.setCell('person', 'alice', 'color', 'red', 'confirmed');
      const exported = grid1.export();
      
      const grid2 = new Grid(sampleCategories);
      grid2.import(exported);
      
      expect(grid2.getCell('person', 'alice', 'color', 'red')).toBe('confirmed');
    });
  });
});
