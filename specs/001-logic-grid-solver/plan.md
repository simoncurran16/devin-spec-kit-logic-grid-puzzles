# Implementation Plan: Logic Grid Puzzle Solver MVP

**Branch**: `001-logic-grid-solver` | **Date**: 2025-11-26 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-logic-grid-solver/spec.md`

## Summary

Build a web-based Logic Grid Puzzle Solver using a minimal-local architecture: a lightweight Node.js backend with HTTP API paired with a vanilla HTML/CSS/JavaScript frontend SPA. The constraint engine is implemented as a modular library within the backend for future extraction. Puzzles and user state persist to local JSON files. The thin-slice milestone demonstrates: load puzzle from disk, open grid, mark cell, observe propagation, save and reload.

## Technical Context

**Language/Version**: Node.js 20 LTS (backend), Vanilla JavaScript ES2022 (frontend)  
**Primary Dependencies**: Express.js (minimal HTTP framework), no frontend framework  
**Storage**: Local JSON files (MVP), SQLite optional future migration  
**Testing**: Jest (backend unit/integration), manual browser testing (frontend MVP)  
**Target Platform**: Developer laptop (macOS/Linux/Windows), modern browsers  
**Project Type**: Web application (backend + frontend)  
**Performance Goals**: <100ms constraint propagation, <500ms file I/O operations  
**Constraints**: No containers, no cloud services, no external databases, runnable via README only  
**Scale/Scope**: Single user, local puzzles, MVP feature set

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Testing & Development Discipline | PASS | Jest for backend tests, contract tests for API, integration tests for constraint engine |
| II. Branching & Code Review | PASS | Working on feature branch `001-logic-grid-solver` |
| III. Merge Gates & Acceptance | PENDING | Will run tests before PR |
| IV. Quality Expectations | PASS | ESLint for linting, minimal dependencies |
| V. Simplicity & Maintainability | PASS | Vanilla JS frontend, minimal Express backend, no unnecessary abstractions |
| VI. Observability & Versioning | PASS | Structured JSON logging, semantic versioning |

## Project Structure

### Documentation (this feature)

```text
specs/001-logic-grid-solver/
├── spec.md              # Feature specification
├── plan.md              # This file
├── research.md          # Technology research notes
├── data-model.md        # Entity schemas and relationships
├── quickstart.md        # Developer setup guide
├── contracts/           # API contracts
│   └── api.md           # HTTP API specification
└── tasks.md             # Implementation tasks (created by /speckit.tasks)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── index.js              # Express app entry point
│   ├── api/
│   │   ├── routes.js         # API route definitions
│   │   ├── puzzles.js        # Puzzle CRUD handlers
│   │   └── state.js          # Puzzle state handlers
│   ├── engine/
│   │   ├── index.js          # Constraint engine exports
│   │   ├── grid.js           # Grid data structure
│   │   ├── constraints.js    # Uniqueness and symmetry rules
│   │   └── propagation.js    # Automatic deduction logic
│   ├── storage/
│   │   ├── index.js          # Storage interface
│   │   └── json-file.js      # JSON file implementation
│   └── utils/
│       ├── logger.js         # Structured logging
│       └── validation.js     # Input validation
├── tests/
│   ├── contract/
│   │   └── api.test.js       # API contract tests
│   ├── integration/
│   │   ├── engine.test.js    # Constraint engine integration
│   │   └── storage.test.js   # File I/O integration
│   └── unit/
│       ├── grid.test.js      # Grid logic unit tests
│       ├── constraints.test.js
│       └── propagation.test.js
├── package.json
└── .eslintrc.json

frontend/
├── index.html                # Main HTML entry
├── css/
│   ├── main.css              # Base styles
│   ├── grid.css              # Grid-specific styles
│   └── components.css        # UI component styles
├── js/
│   ├── app.js                # Application entry point
│   ├── api.js                # Backend API client
│   ├── grid.js               # Grid rendering and interaction
│   ├── state.js              # Local state management
│   └── ui.js                 # UI helpers and components
└── tests/
    └── manual-test-plan.md   # Manual testing checklist

data/
├── puzzles/                  # Puzzle definition files
│   └── sample-puzzle.json    # Sample puzzle for thin-slice
└── state/                    # Saved puzzle states
    └── .gitkeep

README.md                     # Project setup and run instructions
```

**Structure Decision**: Web application structure with separate `backend/` and `frontend/` directories. The constraint engine lives in `backend/src/engine/` as a modular library with no dependencies on Express or HTTP concerns, enabling future extraction. Frontend uses vanilla HTML/CSS/JS with no build step required.

## Architecture Overview

### Component Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (SPA)                        │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │  Grid    │  │  Clues   │  │  File    │  │  State   │    │
│  │  View    │  │  Panel   │  │  Manager │  │  Display │    │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘    │
│       └─────────────┴─────────────┴─────────────┘          │
│                           │                                  │
│                    ┌──────┴──────┐                          │
│                    │  API Client │                          │
│                    └──────┬──────┘                          │
└───────────────────────────┼─────────────────────────────────┘
                            │ HTTP (localhost:3000)
┌───────────────────────────┼─────────────────────────────────┐
│                    Backend (Node.js)                         │
│                    ┌──────┴──────┐                          │
│                    │   Express   │                          │
│                    │   Routes    │                          │
│                    └──────┬──────┘                          │
│       ┌───────────────────┼───────────────────┐             │
│       │                   │                   │             │
│  ┌────┴─────┐      ┌─────┴──────┐     ┌─────┴──────┐      │
│  │  Puzzle  │      │ Constraint │     │   JSON     │      │
│  │  Service │      │   Engine   │     │  Storage   │      │
│  └──────────┘      │  (modular) │     └─────┬──────┘      │
│                    └────────────┘           │              │
└─────────────────────────────────────────────┼──────────────┘
                                              │
                                    ┌─────────┴─────────┐
                                    │   Local Files     │
                                    │  data/puzzles/    │
                                    │  data/state/      │
                                    └───────────────────┘
```

### Data Flow: Thin-Slice Milestone

1. **Load Puzzle**: Frontend requests `GET /api/puzzles/:id` → Backend reads JSON file → Returns puzzle definition
2. **Render Grid**: Frontend builds grid UI from puzzle categories and items
3. **Mark Cell**: User clicks cell → Frontend sends `POST /api/state/:id/mark` with cell coordinates and new state
4. **Propagate**: Backend constraint engine applies symmetry rules → Returns updated grid state with all propagated changes
5. **Save State**: Frontend requests `POST /api/state/:id/save` → Backend writes state to JSON file
6. **Reload**: Frontend requests `GET /api/state/:id` → Backend reads saved state → Grid displays with preserved markings

## API Design

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/puzzles` | List available puzzles |
| GET | `/api/puzzles/:id` | Get puzzle definition |
| POST | `/api/puzzles` | Create new puzzle |
| POST | `/api/puzzles/import` | Import puzzle from uploaded JSON |
| GET | `/api/state/:puzzleId` | Get current puzzle state |
| POST | `/api/state/:puzzleId/mark` | Mark a cell (triggers propagation) |
| POST | `/api/state/:puzzleId/save` | Save current state to disk |
| POST | `/api/state/:puzzleId/reset` | Reset puzzle to initial state |

### Request/Response Examples

**Mark Cell Request:**
```json
POST /api/state/sample-puzzle/mark
{
  "row": { "category": "names", "item": "Alice" },
  "col": { "category": "colors", "item": "Red" },
  "state": "confirmed"
}
```

**Mark Cell Response (with propagation):**
```json
{
  "success": true,
  "changes": [
    { "row": {"category": "names", "item": "Alice"}, "col": {"category": "colors", "item": "Red"}, "state": "confirmed" },
    { "row": {"category": "colors", "item": "Red"}, "col": {"category": "names", "item": "Alice"}, "state": "confirmed" },
    { "row": {"category": "names", "item": "Alice"}, "col": {"category": "colors", "item": "Blue"}, "state": "eliminated" },
    { "row": {"category": "names", "item": "Alice"}, "col": {"category": "colors", "item": "Green"}, "state": "eliminated" },
    { "row": {"category": "names", "item": "Bob"}, "col": {"category": "colors", "item": "Red"}, "state": "eliminated" },
    { "row": {"category": "names", "item": "Carol"}, "col": {"category": "colors", "item": "Red"}, "state": "eliminated" }
  ],
  "warnings": []
}
```

## Data Model

### Puzzle Definition Schema

```json
{
  "id": "sample-puzzle",
  "title": "Sample Logic Puzzle",
  "description": "A simple 3x3 puzzle for testing",
  "categories": [
    {
      "id": "names",
      "label": "Names",
      "items": ["Alice", "Bob", "Carol"]
    },
    {
      "id": "colors",
      "label": "Colors", 
      "items": ["Red", "Blue", "Green"]
    },
    {
      "id": "houses",
      "label": "Houses",
      "items": ["House 1", "House 2", "House 3"]
    }
  ],
  "clues": [
    { "id": 1, "text": "Alice does not live in the red house." },
    { "id": 2, "text": "Bob lives in House 2." },
    { "id": 3, "text": "The person in the green house lives in House 1." }
  ],
  "metadata": {
    "author": "Test Author",
    "difficulty": "easy",
    "created": "2025-11-26"
  }
}
```

### Puzzle State Schema

```json
{
  "puzzleId": "sample-puzzle",
  "lastModified": "2025-11-26T14:30:00Z",
  "grid": {
    "names:colors": {
      "Alice:Red": "eliminated",
      "Alice:Blue": "unknown",
      "Alice:Green": "confirmed",
      "Bob:Red": "unknown",
      "Bob:Blue": "confirmed",
      "Bob:Green": "eliminated",
      "Carol:Red": "confirmed",
      "Carol:Blue": "eliminated",
      "Carol:Green": "eliminated"
    },
    "names:houses": {
      "Alice:House 1": "confirmed",
      "...": "..."
    },
    "colors:houses": {
      "...": "..."
    }
  },
  "progress": {
    "cellsMarked": 12,
    "totalCells": 27,
    "isComplete": false
  }
}
```

## Constraint Engine Design

The constraint engine is implemented as a pure JavaScript module with no external dependencies, making it easily extractable.

### Core Rules

1. **Uniqueness**: Each item in a category matches exactly one item in every other category
2. **Symmetry**: If A=B is confirmed, then B=A is confirmed; if A≠B is eliminated, then B≠A is eliminated
3. **Row/Column Exclusion**: If a cell is confirmed, all other cells in the same row and column (within that sub-grid) are eliminated
4. **Completion Detection**: When N-1 cells in a row/column are eliminated, the remaining cell is confirmed

### Module Interface

```javascript
// engine/index.js
export class ConstraintEngine {
  constructor(puzzle) { }
  
  // Apply a marking and return all propagated changes
  mark(row, col, state) → { changes: [], warnings: [], errors: [] }
  
  // Validate current grid state
  validate() → { valid: boolean, violations: [] }
  
  // Check if puzzle is complete
  isComplete() → boolean
  
  // Reset to initial state
  reset() → void
}
```

## Development Phases

### Phase 1: Foundation (Thin-Slice)
- Set up project structure and dependencies
- Implement JSON file storage
- Create sample puzzle file
- Build basic constraint engine (symmetry + row/column exclusion)
- Create minimal Express API (load, mark, save)
- Build basic grid UI (render, click to mark)
- **Deliverable**: Thin-slice demo working end-to-end

### Phase 2: Core Features
- Puzzle creation/import UI
- Full constraint propagation
- Clue display panel
- Error handling and validation
- **Deliverable**: Usable MVP with all P1/P2 user stories

### Phase 3: Polish
- Improved UI/UX
- Edge case handling
- Documentation
- **Deliverable**: Production-ready MVP

## Dependencies

### Backend (package.json)

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5"
  },
  "devDependencies": {
    "jest": "^29.7.0",
    "eslint": "^8.56.0",
    "nodemon": "^3.0.2"
  }
}
```

### Frontend

No npm dependencies. Vanilla HTML/CSS/JavaScript only.

## Complexity Tracking

No constitution violations. Architecture follows simplicity principles:
- Minimal dependencies (Express only for backend)
- No build step for frontend
- Local file storage only
- Modular constraint engine for future extraction

## Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Grid rendering complexity for many categories | Medium | Start with 3-4 category limit, expand later |
| File I/O race conditions | Low | Single-user MVP, add locking if needed |
| Browser compatibility | Low | Target modern browsers only, document requirements |
| Constraint engine performance | Low | Simple puzzles first, optimize if needed |
