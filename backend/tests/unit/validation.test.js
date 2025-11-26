import { validatePuzzle, validateCellMark, sanitizeId } from '../../src/utils/validation.js';

describe('validatePuzzle', () => {
  const validPuzzle = {
    id: 'test-puzzle',
    title: 'Test Puzzle',
    categories: [
      {
        id: 'cat1',
        name: 'Category 1',
        items: [
          { id: 'item1', name: 'Item 1' },
          { id: 'item2', name: 'Item 2' },
        ],
      },
      {
        id: 'cat2',
        name: 'Category 2',
        items: [
          { id: 'itemA', name: 'Item A' },
          { id: 'itemB', name: 'Item B' },
        ],
      },
    ],
    clues: [{ id: 'clue1', text: 'Test clue' }],
  };

  test('accepts valid puzzle', () => {
    const result = validatePuzzle(validPuzzle);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  test('rejects puzzle without id', () => {
    const puzzle = { ...validPuzzle, id: undefined };
    const result = validatePuzzle(puzzle);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Puzzle must have a string id');
  });

  test('rejects puzzle without title', () => {
    const puzzle = { ...validPuzzle, title: undefined };
    const result = validatePuzzle(puzzle);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Puzzle must have a string title');
  });

  test('rejects puzzle with less than 2 categories', () => {
    const puzzle = {
      ...validPuzzle,
      categories: [validPuzzle.categories[0]],
    };
    const result = validatePuzzle(puzzle);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Puzzle must have at least 2 categories');
  });

  test('rejects puzzle with mismatched item counts', () => {
    const puzzle = {
      ...validPuzzle,
      categories: [
        validPuzzle.categories[0],
        {
          id: 'cat2',
          name: 'Category 2',
          items: [{ id: 'itemA', name: 'Item A' }],
        },
      ],
    };
    const result = validatePuzzle(puzzle);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('All categories must have the same number of items');
  });

  test('rejects category with less than 2 items', () => {
    const puzzle = {
      ...validPuzzle,
      categories: [
        {
          id: 'cat1',
          name: 'Category 1',
          items: [{ id: 'item1', name: 'Item 1' }],
        },
        {
          id: 'cat2',
          name: 'Category 2',
          items: [{ id: 'itemA', name: 'Item A' }],
        },
      ],
    };
    const result = validatePuzzle(puzzle);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Each category must have at least 2 items');
  });

  test('rejects category without id', () => {
    const puzzle = {
      ...validPuzzle,
      categories: [
        { name: 'Category 1', items: validPuzzle.categories[0].items },
        validPuzzle.categories[1],
      ],
    };
    const result = validatePuzzle(puzzle);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('must have a string id'))).toBe(true);
  });

  test('rejects item without id', () => {
    const puzzle = {
      ...validPuzzle,
      categories: [
        {
          id: 'cat1',
          name: 'Category 1',
          items: [
            { name: 'Item 1' },
            { id: 'item2', name: 'Item 2' },
          ],
        },
        validPuzzle.categories[1],
      ],
    };
    const result = validatePuzzle(puzzle);
    expect(result.valid).toBe(false);
    expect(result.errors.some(e => e.includes('item') && e.includes('must have a string id'))).toBe(true);
  });

  test('accepts puzzle without clues', () => {
    const puzzle = { ...validPuzzle, clues: undefined };
    const result = validatePuzzle(puzzle);
    expect(result.valid).toBe(true);
  });

  test('rejects non-array clues', () => {
    const puzzle = { ...validPuzzle, clues: 'not an array' };
    const result = validatePuzzle(puzzle);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Clues must be an array if provided');
  });
});

describe('validateCellMark', () => {
  const validMark = {
    category1: 'person',
    item1: 'alice',
    category2: 'color',
    item2: 'red',
    state: 'confirmed',
  };

  test('accepts valid mark', () => {
    const result = validateCellMark(validMark);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  test('accepts eliminated state', () => {
    const mark = { ...validMark, state: 'eliminated' };
    const result = validateCellMark(mark);
    expect(result.valid).toBe(true);
  });

  test('accepts unknown state', () => {
    const mark = { ...validMark, state: 'unknown' };
    const result = validateCellMark(mark);
    expect(result.valid).toBe(true);
  });

  test('rejects invalid state', () => {
    const mark = { ...validMark, state: 'invalid' };
    const result = validateCellMark(mark);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Mark state must be one of: confirmed, eliminated, unknown');
  });

  test('rejects mark without category1', () => {
    const mark = { ...validMark, category1: undefined };
    const result = validateCellMark(mark);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Mark must have a string category1');
  });

  test('rejects mark without item1', () => {
    const mark = { ...validMark, item1: undefined };
    const result = validateCellMark(mark);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Mark must have a string item1');
  });
});

describe('sanitizeId', () => {
  test('keeps alphanumeric characters', () => {
    expect(sanitizeId('abc123')).toBe('abc123');
  });

  test('keeps hyphens and underscores', () => {
    expect(sanitizeId('my-puzzle_1')).toBe('my-puzzle_1');
  });

  test('removes special characters', () => {
    expect(sanitizeId('puzzle@#$%')).toBe('puzzle');
  });

  test('removes spaces', () => {
    expect(sanitizeId('my puzzle')).toBe('mypuzzle');
  });

  test('handles empty string', () => {
    expect(sanitizeId('')).toBe('');
  });
});
