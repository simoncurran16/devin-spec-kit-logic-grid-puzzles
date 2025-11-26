export function validatePuzzle(puzzle) {
  const errors = [];

  if (!puzzle.id || typeof puzzle.id !== 'string') {
    errors.push('Puzzle must have a string id');
  }

  if (!puzzle.title || typeof puzzle.title !== 'string') {
    errors.push('Puzzle must have a string title');
  }

  if (!Array.isArray(puzzle.categories) || puzzle.categories.length < 2) {
    errors.push('Puzzle must have at least 2 categories');
  } else {
    const itemCounts = puzzle.categories.map(c => c.items?.length ?? 0);
    const firstCount = itemCounts[0];
    
    if (!itemCounts.every(count => count === firstCount)) {
      errors.push('All categories must have the same number of items');
    }

    if (firstCount < 2) {
      errors.push('Each category must have at least 2 items');
    }

    puzzle.categories.forEach((category, index) => {
      if (!category.id || typeof category.id !== 'string') {
        errors.push(`Category ${index} must have a string id`);
      }
      if (!category.name || typeof category.name !== 'string') {
        errors.push(`Category ${index} must have a string name`);
      }
      if (!Array.isArray(category.items)) {
        errors.push(`Category ${index} must have an items array`);
      } else {
        category.items.forEach((item, itemIndex) => {
          if (!item.id || typeof item.id !== 'string') {
            errors.push(`Category ${index}, item ${itemIndex} must have a string id`);
          }
          if (!item.name || typeof item.name !== 'string') {
            errors.push(`Category ${index}, item ${itemIndex} must have a string name`);
          }
        });
      }
    });
  }

  if (puzzle.clues && !Array.isArray(puzzle.clues)) {
    errors.push('Clues must be an array if provided');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateCellMark(mark) {
  const errors = [];

  if (!mark.category1 || typeof mark.category1 !== 'string') {
    errors.push('Mark must have a string category1');
  }

  if (!mark.item1 || typeof mark.item1 !== 'string') {
    errors.push('Mark must have a string item1');
  }

  if (!mark.category2 || typeof mark.category2 !== 'string') {
    errors.push('Mark must have a string category2');
  }

  if (!mark.item2 || typeof mark.item2 !== 'string') {
    errors.push('Mark must have a string item2');
  }

  if (!['confirmed', 'eliminated', 'unknown'].includes(mark.state)) {
    errors.push('Mark state must be one of: confirmed, eliminated, unknown');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function sanitizeId(id) {
  return id.replace(/[^a-zA-Z0-9_-]/g, '');
}
