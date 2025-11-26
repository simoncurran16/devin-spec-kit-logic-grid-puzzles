import { listPuzzles, getPuzzle, getState, saveState, resetState, createPuzzle, importPuzzle } from './api.js';
import { setPuzzle, getPuzzle as getCurrentPuzzle, getGrid, setGrid, reset as resetLocalState } from './state.js';
import { initGrid, renderGrid, updateGridFromState } from './grid.js';
import { initUI, renderClues, showPuzzleList, showAlert, showCreatePuzzleForm, showImportPuzzleForm } from './ui.js';

let loadBtn, saveBtn, resetBtn;
let puzzleTitle, statusMessage, progressInfo;
let gridContainer, cluesList;

document.addEventListener('DOMContentLoaded', init);

async function init() {
  loadBtn = document.getElementById('load-btn');
  saveBtn = document.getElementById('save-btn');
  resetBtn = document.getElementById('reset-btn');
  puzzleTitle = document.getElementById('puzzle-title');
  statusMessage = document.getElementById('status-message');
  progressInfo = document.getElementById('progress-info');
  gridContainer = document.getElementById('grid-container');
  cluesList = document.getElementById('clues-list');
  
  initUI();
  initGrid(gridContainer, updateStatus);
  
  loadBtn.addEventListener('click', handleLoad);
  saveBtn.addEventListener('click', handleSave);
  resetBtn.addEventListener('click', handleReset);
  
  updateStatus('Ready. Click "Load Puzzle" to begin.');
}

async function handleLoad() {
  try {
    updateStatus('Loading puzzles...');
    const puzzles = await listPuzzles();
    showPuzzleList(puzzles, loadPuzzle, handleCreate, handleImport);
  } catch (error) {
    console.error('Failed to load puzzles:', error);
    updateStatus(`Error: ${error.message}`);
    showAlert('Failed to load puzzles. Is the backend running?', 'error');
  }
}

function handleCreate() {
  showCreatePuzzleForm(async (puzzleData) => {
    try {
      updateStatus('Creating puzzle...');
      const puzzle = await createPuzzle(puzzleData);
      showAlert(`Puzzle "${puzzle.title}" created successfully!`, 'success');
      await loadPuzzle(puzzle.id);
    } catch (error) {
      console.error('Failed to create puzzle:', error);
      updateStatus(`Error: ${error.message}`);
      showAlert(`Failed to create puzzle: ${error.message}`, 'error');
    }
  });
}

function handleImport() {
  showImportPuzzleForm(async (puzzleData) => {
    try {
      updateStatus('Importing puzzle...');
      const puzzle = await importPuzzle(puzzleData);
      showAlert(`Puzzle "${puzzle.title}" imported successfully!`, 'success');
      await loadPuzzle(puzzle.id);
    } catch (error) {
      console.error('Failed to import puzzle:', error);
      updateStatus(`Error: ${error.message}`);
      showAlert(`Failed to import puzzle: ${error.message}`, 'error');
    }
  });
}

async function loadDefaultPuzzle() {
  try {
    await loadPuzzle('sample-puzzle');
  } catch (error) {
    updateStatus('No puzzles available. Please start the backend server.');
    showAlert('Could not load sample puzzle. Make sure the backend is running on port 3000.', 'error');
  }
}

async function loadPuzzle(puzzleId) {
  try {
    updateStatus(`Loading puzzle: ${puzzleId}...`);
    
    const puzzle = await getPuzzle(puzzleId);
    if (!puzzle) {
      throw new Error('Puzzle not found');
    }
    
    setPuzzle(puzzle);
    
    const state = await getState(puzzleId);
    const gridState = state?.grid || {};
    setGrid(gridState);
    
    puzzleTitle.textContent = puzzle.title;
    
    renderClues(puzzle.clues, cluesList);
    
    renderGrid(puzzle, gridState);
    
    saveBtn.disabled = false;
    resetBtn.disabled = false;
    
    updateStatus(`Loaded: ${puzzle.title}`);
    updateProgress(gridState, puzzle);
  } catch (error) {
    console.error('Failed to load puzzle:', error);
    updateStatus(`Error: ${error.message}`);
    showAlert(`Failed to load puzzle: ${error.message}`, 'error');
  }
}

async function handleSave() {
  const puzzle = getCurrentPuzzle();
  if (!puzzle) {
    updateStatus('No puzzle loaded');
    return;
  }
  
  try {
    updateStatus('Saving...');
    const grid = getGrid();
    await saveState(puzzle.id, grid);
    updateStatus('Progress saved!');
    showAlert('Progress saved successfully', 'success');
  } catch (error) {
    console.error('Failed to save:', error);
    updateStatus(`Error: ${error.message}`);
    showAlert(`Failed to save: ${error.message}`, 'error');
  }
}

async function handleReset() {
  const puzzle = getCurrentPuzzle();
  if (!puzzle) {
    updateStatus('No puzzle loaded');
    return;
  }
  
  if (!confirm('Are you sure you want to reset all progress on this puzzle?')) {
    return;
  }
  
  try {
    updateStatus('Resetting...');
    await resetState(puzzle.id);
    
    setGrid({});
    renderGrid(puzzle, {});
    
    updateStatus('Progress reset');
    updateProgress({}, puzzle);
  } catch (error) {
    console.error('Failed to reset:', error);
    updateStatus(`Error: ${error.message}`);
  }
}

function updateStatus(message) {
  if (statusMessage) {
    statusMessage.textContent = message;
  }
}

function updateProgress(gridState, puzzle) {
  if (!progressInfo || !puzzle) return;
  
  const totalCells = countTotalCells(puzzle);
  const markedCells = Object.keys(gridState || {}).length;
  const confirmedCells = Object.values(gridState || {}).filter(s => s === 'confirmed').length;
  
  progressInfo.textContent = `${confirmedCells} confirmed / ${markedCells} marked / ${totalCells} total`;
}

function countTotalCells(puzzle) {
  const n = puzzle.categories.length;
  const itemCount = puzzle.categories[0].items.length;
  const subGrids = (n * (n - 1)) / 2;
  return subGrids * itemCount * itemCount;
}
