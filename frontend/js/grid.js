import { markCell } from './api.js';
import { getPuzzle, getGrid, setGrid, applyChanges } from './state.js';

let gridContainer = null;
let onStatusUpdate = null;

export function initGrid(container, statusCallback) {
  gridContainer = container;
  onStatusUpdate = statusCallback;
}

export function renderGrid(puzzle, gridState) {
  if (!gridContainer) return;
  
  setGrid(gridState);
  gridContainer.innerHTML = '';
  
  const categories = puzzle.categories;
  const numCategories = categories.length;
  
  const wrapper = document.createElement('div');
  wrapper.className = 'logic-grid';
  
  for (let i = 0; i < numCategories - 1; i++) {
    for (let j = i + 1; j < numCategories; j++) {
      const subGrid = createSubGrid(categories[i], categories[j], gridState);
      wrapper.appendChild(subGrid);
    }
  }
  
  const legend = createLegend();
  wrapper.appendChild(legend);
  
  gridContainer.appendChild(wrapper);
}

function createSubGrid(category1, category2, gridState) {
  const section = document.createElement('div');
  section.className = 'grid-section';
  
  const header = document.createElement('div');
  header.className = 'grid-section-header';
  header.textContent = `${category1.name} vs ${category2.name}`;
  section.appendChild(header);
  
  const table = document.createElement('table');
  
  const headerRow = document.createElement('tr');
  headerRow.appendChild(document.createElement('th'));
  
  for (const item2 of category2.items) {
    const th = document.createElement('th');
    th.className = 'item-label col-label';
    th.textContent = item2.name;
    headerRow.appendChild(th);
  }
  table.appendChild(headerRow);
  
  for (const item1 of category1.items) {
    const row = document.createElement('tr');
    
    const labelCell = document.createElement('td');
    labelCell.className = 'item-label row-label';
    labelCell.textContent = item1.name;
    row.appendChild(labelCell);
    
    for (const item2 of category2.items) {
      const cell = document.createElement('td');
      cell.className = 'grid-cell';
      cell.dataset.category1 = category1.id;
      cell.dataset.item1 = item1.id;
      cell.dataset.category2 = category2.id;
      cell.dataset.item2 = item2.id;
      
      const state = getCellStateFromGrid(gridState, category1.id, item1.id, category2.id, item2.id);
      cell.classList.add(state);
      
      cell.addEventListener('click', handleCellClick);
      cell.setAttribute('tabindex', '0');
      cell.addEventListener('keydown', handleCellKeydown);
      cell.title = getCellTooltip(state, item1.name, item2.name);
      
      row.appendChild(cell);
    }
    
    table.appendChild(row);
  }
  
  section.appendChild(table);
  return section;
}

function getCellStateFromGrid(gridState, category1, item1, category2, item2) {
  if (!gridState) return 'unknown';
  
  const key = makeCellKey(category1, item1, category2, item2);
  return gridState[key] || 'unknown';
}

function getCellTooltip(state, item1Name, item2Name) {
  const stateText = {
    unknown: 'Unknown',
    confirmed: 'Confirmed',
    eliminated: 'Eliminated',
  };
  const nextAction = {
    unknown: 'Click to confirm',
    confirmed: 'Click to eliminate',
    eliminated: 'Click to reset',
  };
  return `${item1Name} + ${item2Name}: ${stateText[state]}\n${nextAction[state]}`;
}

function makeCellKey(category1, item1, category2, item2) {
  const sorted = [[category1, item1], [category2, item2]].sort((a, b) => {
    if (a[0] < b[0]) return -1;
    if (a[0] > b[0]) return 1;
    if (a[1] < b[1]) return -1;
    if (a[1] > b[1]) return 1;
    return 0;
  });
  return `${sorted[0][0]}:${sorted[0][1]}|${sorted[1][0]}:${sorted[1][1]}`;
}

async function handleCellClick(event) {
  const cell = event.target;
  await cycleCell(cell);
}

function handleCellKeydown(event) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    cycleCell(event.target);
  } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault();
    navigateCell(event.target, event.key);
  }
}

function navigateCell(currentCell, direction) {
  const table = currentCell.closest('table');
  if (!table) return;
  
  const row = currentCell.parentElement;
  const rows = Array.from(table.querySelectorAll('tr')).filter(r => r.querySelector('.grid-cell'));
  const rowIndex = rows.indexOf(row);
  const cells = Array.from(row.querySelectorAll('.grid-cell'));
  const cellIndex = cells.indexOf(currentCell);
  
  let targetCell = null;
  
  switch (direction) {
    case 'ArrowUp':
      if (rowIndex > 0) {
        const prevRow = rows[rowIndex - 1];
        targetCell = prevRow.querySelectorAll('.grid-cell')[cellIndex];
      }
      break;
    case 'ArrowDown':
      if (rowIndex < rows.length - 1) {
        const nextRow = rows[rowIndex + 1];
        targetCell = nextRow.querySelectorAll('.grid-cell')[cellIndex];
      }
      break;
    case 'ArrowLeft':
      if (cellIndex > 0) {
        targetCell = cells[cellIndex - 1];
      }
      break;
    case 'ArrowRight':
      if (cellIndex < cells.length - 1) {
        targetCell = cells[cellIndex + 1];
      }
      break;
  }
  
  if (targetCell) {
    targetCell.focus();
  }
}

async function cycleCell(cell) {
  const puzzle = getPuzzle();
  if (!puzzle) return;
  
  const { category1, item1, category2, item2 } = cell.dataset;
  const currentState = getCurrentCellState(cell);
  const nextState = getNextState(currentState);
  
  try {
    if (onStatusUpdate) {
      onStatusUpdate('Updating...');
    }
    
    const result = await markCell(puzzle.id, category1, item1, category2, item2, nextState);
    
    if (result.warnings && result.warnings.length > 0) {
      if (onStatusUpdate) {
        onStatusUpdate(`Warning: ${result.warnings[0].message}`);
      }
      return;
    }
    
    setGrid(result.grid);
    
    updateCellDisplay(cell, nextState);
    
    if (result.changes && result.changes.length > 1) {
      highlightChanges(result.changes.slice(1));
    }
    
    if (onStatusUpdate) {
      const changeCount = result.changes ? result.changes.length - 1 : 0;
      if (changeCount > 0) {
        onStatusUpdate(`Updated ${changeCount + 1} cells (${changeCount} propagated)`);
      } else {
        onStatusUpdate('Cell updated');
      }
    }
  } catch (error) {
    console.error('Failed to mark cell:', error);
    if (onStatusUpdate) {
      onStatusUpdate(`Error: ${error.message}`);
    }
  }
}

function getCurrentCellState(cell) {
  if (cell.classList.contains('confirmed')) return 'confirmed';
  if (cell.classList.contains('eliminated')) return 'eliminated';
  return 'unknown';
}

function getNextState(currentState) {
  switch (currentState) {
    case 'unknown': return 'confirmed';
    case 'confirmed': return 'eliminated';
    case 'eliminated': return 'unknown';
    default: return 'unknown';
  }
}

function updateCellDisplay(cell, state) {
  cell.classList.remove('unknown', 'confirmed', 'eliminated');
  cell.classList.add(state);
  
  const { item1, item2 } = cell.dataset;
  const puzzle = getPuzzle();
  if (puzzle) {
    const item1Name = findItemName(puzzle, cell.dataset.category1, item1);
    const item2Name = findItemName(puzzle, cell.dataset.category2, item2);
    cell.title = getCellTooltip(state, item1Name, item2Name);
  }
}

function findItemName(puzzle, categoryId, itemId) {
  const category = puzzle.categories.find(c => c.id === categoryId);
  if (!category) return itemId;
  const item = category.items.find(i => i.id === itemId);
  return item ? item.name : itemId;
}

function highlightChanges(changes) {
  for (const change of changes) {
    const cell = findCell(change.category1, change.item1, change.category2, change.item2);
    if (cell) {
      updateCellDisplay(cell, change.state);
      cell.classList.add('just-changed');
      setTimeout(() => {
        cell.classList.remove('just-changed');
      }, 500);
    }
  }
}

function findCell(category1, item1, category2, item2) {
  const cells = gridContainer.querySelectorAll('.grid-cell');
  for (const cell of cells) {
    const d = cell.dataset;
    if ((d.category1 === category1 && d.item1 === item1 && d.category2 === category2 && d.item2 === item2) ||
        (d.category1 === category2 && d.item1 === item2 && d.category2 === category1 && d.item2 === item1)) {
      return cell;
    }
  }
  return null;
}

function createLegend() {
  const legend = document.createElement('div');
  legend.className = 'grid-legend';
  
  const items = [
    { state: 'unknown', label: 'Unknown', symbol: '' },
    { state: 'confirmed', label: 'Confirmed', symbol: 'O' },
    { state: 'eliminated', label: 'Eliminated', symbol: 'X' },
  ];
  
  for (const item of items) {
    const legendItem = document.createElement('div');
    legendItem.className = 'legend-item';
    
    const swatch = document.createElement('span');
    swatch.className = `legend-swatch ${item.state}`;
    swatch.textContent = item.symbol;
    
    const label = document.createElement('span');
    label.textContent = item.label;
    
    legendItem.appendChild(swatch);
    legendItem.appendChild(label);
    legend.appendChild(legendItem);
  }
  
  return legend;
}

export function updateGridFromState(gridState) {
  if (!gridContainer) return;
  
  const cells = gridContainer.querySelectorAll('.grid-cell');
  for (const cell of cells) {
    const { category1, item1, category2, item2 } = cell.dataset;
    const state = getCellStateFromGrid(gridState, category1, item1, category2, item2);
    updateCellDisplay(cell, state);
  }
}
