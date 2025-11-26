# Logic Grid Puzzle Solver

A web-based Logic Grid Puzzle Solver that transforms classic logic grid puzzles into an interactive digital experience.

## Quick Start

### Prerequisites

- Node.js 20 LTS or later
- A modern web browser (Chrome, Firefox, Safari, Edge)

### Setup

1. Clone the repository and navigate to the project directory:

```bash
cd arch-q4-logic-grid-puzzles
```

2. Install backend dependencies:

```bash
cd backend
npm install
```

3. Start the backend server:

```bash
npm start
```

The API server will start on `http://localhost:3000`.

4. Open the frontend in your browser:

Open `frontend/index.html` directly in your browser, or serve it with any static file server:

```bash
# Using Python (if available)
cd ../frontend
python -m http.server 8080

# Then open http://localhost:8080 in your browser
```

### Usage

1. Click "Load Puzzle" to load the sample puzzle
2. Click on grid cells to cycle through states:
   - Empty (unknown)
   - Green circle (confirmed match)
   - Red X (eliminated)
3. The system automatically propagates constraints (symmetry, row/column exclusion)
4. Click "Save Progress" to save your current state
5. Your progress persists across sessions

## Project Structure

```
arch-q4-logic-grid-puzzles/
├── backend/                 # Node.js API server
│   ├── src/
│   │   ├── api/            # Express route handlers
│   │   ├── engine/         # Constraint engine (modular)
│   │   ├── storage/        # File system persistence
│   │   └── utils/          # Logging, validation
│   └── tests/              # Jest tests
├── frontend/               # Vanilla HTML/CSS/JS SPA
│   ├── css/               # Stylesheets
│   ├── js/                # JavaScript modules
│   └── index.html         # Main entry point
├── data/                   # Puzzle and state storage
│   ├── puzzles/           # Puzzle definition files
│   └── state/             # Saved puzzle states
└── specs/                  # Specification documents
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/puzzles` | List all puzzles |
| GET | `/api/puzzles/:id` | Get puzzle by ID |
| POST | `/api/puzzles` | Create new puzzle |
| POST | `/api/puzzles/import` | Import puzzle from JSON |
| GET | `/api/state/:id` | Get puzzle state |
| POST | `/api/state/:id/mark` | Mark a cell (with propagation) |
| POST | `/api/state/:id/save` | Save puzzle state |
| DELETE | `/api/state/:id` | Reset puzzle state |

## Development

### Running Tests

```bash
cd backend
npm test
```

### Linting

```bash
cd backend
npm run lint
```

### Development Mode (auto-reload)

```bash
cd backend
npm run dev
```

## Architecture

The application follows a minimal-local architecture:

- **Backend**: Express.js API server with modular constraint engine
- **Frontend**: Vanilla HTML/CSS/JavaScript (no build step required)
- **Storage**: Local JSON files (no database required)

The constraint engine is designed as a separable module that can be extracted for reuse in other contexts.

## License

MIT
