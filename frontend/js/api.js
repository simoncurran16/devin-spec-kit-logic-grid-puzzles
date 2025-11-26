const API_BASE = 'http://localhost:3000/api';

export async function listPuzzles() {
  const response = await fetch(`${API_BASE}/puzzles`);
  if (!response.ok) {
    throw new Error(`Failed to list puzzles: ${response.statusText}`);
  }
  const data = await response.json();
  return data.puzzles;
}

export async function getPuzzle(id) {
  const response = await fetch(`${API_BASE}/puzzles/${encodeURIComponent(id)}`);
  if (!response.ok) {
    if (response.status === 404) {
      return null;
    }
    throw new Error(`Failed to get puzzle: ${response.statusText}`);
  }
  const data = await response.json();
  return data.puzzle;
}

export async function createPuzzle(puzzle) {
  const response = await fetch(`${API_BASE}/puzzles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(puzzle),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.details?.join(', ') || 'Failed to create puzzle');
  }
  const data = await response.json();
  return data.puzzle;
}

export async function importPuzzle(puzzle) {
  const response = await fetch(`${API_BASE}/puzzles/import`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(puzzle),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.details?.join(', ') || 'Failed to import puzzle');
  }
  const data = await response.json();
  return data.puzzle;
}

export async function getState(puzzleId) {
  const response = await fetch(`${API_BASE}/state/${encodeURIComponent(puzzleId)}`);
  if (!response.ok) {
    if (response.status === 404) {
      return null;
    }
    throw new Error(`Failed to get state: ${response.statusText}`);
  }
  const data = await response.json();
  return data.state;
}

export async function markCell(puzzleId, category1, item1, category2, item2, state) {
  const response = await fetch(`${API_BASE}/state/${encodeURIComponent(puzzleId)}/mark`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ category1, item1, category2, item2, state }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.details?.join(', ') || 'Failed to mark cell');
  }
  return response.json();
}

export async function saveState(puzzleId, grid) {
  const response = await fetch(`${API_BASE}/state/${encodeURIComponent(puzzleId)}/save`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ grid }),
  });
  if (!response.ok) {
    throw new Error(`Failed to save state: ${response.statusText}`);
  }
  return response.json();
}

export async function resetState(puzzleId) {
  const response = await fetch(`${API_BASE}/state/${encodeURIComponent(puzzleId)}`, {
    method: 'DELETE',
  });
  if (!response.ok && response.status !== 404) {
    throw new Error(`Failed to reset state: ${response.statusText}`);
  }
  return { success: true };
}
