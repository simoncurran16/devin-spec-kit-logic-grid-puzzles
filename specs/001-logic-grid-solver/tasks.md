# Tasks: Logic Grid Puzzle Solver MVP

**Input**: Design documents from `/specs/001-logic-grid-solver/`
**Prerequisites**: plan.md (required), spec.md (required for user stories)

**Tests**: Tests are included per constitution requirements (Red-Green-Refactor, test-first mindset).

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `backend/src/`, `frontend/`
- Paths follow plan.md structure

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create project directory structure per plan.md (backend/, frontend/, data/)
- [ ] T002 Initialize Node.js project with package.json in backend/
- [ ] T003 [P] Install Express.js and cors dependencies in backend/
- [ ] T004 [P] Install Jest and ESLint dev dependencies in backend/
- [ ] T005 [P] Configure ESLint in backend/.eslintrc.json
- [ ] T006 [P] Create frontend/index.html with basic HTML structure
- [ ] T007 [P] Create frontend/css/main.css with base styles
- [ ] T008 Create data/puzzles/ and data/state/ directories with .gitkeep
- [ ] T009 Create sample puzzle file at data/puzzles/sample-puzzle.json
- [ ] T010 Create README.md with setup and run instructions

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**CRITICAL**: No user story work can begin until this phase is complete

- [ ] T011 Create backend/src/index.js Express app entry point with CORS
- [ ] T012 [P] Create backend/src/utils/logger.js with structured JSON logging
- [ ] T013 [P] Create backend/src/utils/validation.js with input validation helpers
- [ ] T014 Create backend/src/api/routes.js with route definitions
- [ ] T015 Create backend/src/storage/index.js storage interface
- [ ] T016 Create backend/src/storage/json-file.js JSON file implementation
- [ ] T017 [P] Create frontend/js/api.js API client module
- [ ] T018 [P] Create frontend/js/state.js local state management module
- [ ] T019 Add npm scripts to backend/package.json (start, dev, test, lint)

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Thin-Slice End-to-End Demo (Priority: P1) MVP

**Goal**: Load puzzle from disk, open grid, mark cell, observe propagation, save and reload

**Independent Test**: Run app, load sample-puzzle.json, click a cell, see symmetric changes, save, reload, verify markings persist

### Tests for User Story 1

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T020 [P] [US1] Contract test for GET /api/puzzles/:id in backend/tests/contract/api.test.js
- [ ] T021 [P] [US1] Contract test for POST /api/state/:id/mark in backend/tests/contract/api.test.js
- [ ] T022 [P] [US1] Contract test for POST /api/state/:id/save in backend/tests/contract/api.test.js
- [ ] T023 [P] [US1] Contract test for GET /api/state/:id in backend/tests/contract/api.test.js
- [ ] T024 [P] [US1] Unit test for Grid data structure in backend/tests/unit/grid.test.js
- [ ] T025 [P] [US1] Unit test for symmetry propagation in backend/tests/unit/propagation.test.js
- [ ] T026 [P] [US1] Unit test for row/column exclusion in backend/tests/unit/constraints.test.js
- [ ] T027 [US1] Integration test for constraint engine in backend/tests/integration/engine.test.js

### Implementation for User Story 1

**Constraint Engine (modular library):**
- [ ] T028 [P] [US1] Create backend/src/engine/index.js with ConstraintEngine class exports
- [ ] T029 [P] [US1] Create backend/src/engine/grid.js with Grid data structure
- [ ] T030 [US1] Create backend/src/engine/constraints.js with uniqueness rules (depends on T029)
- [ ] T031 [US1] Create backend/src/engine/propagation.js with symmetry and exclusion logic (depends on T029, T030)

**API Endpoints:**
- [ ] T032 [US1] Create backend/src/api/puzzles.js with GET /api/puzzles/:id handler
- [ ] T033 [US1] Create backend/src/api/state.js with GET /api/state/:id handler
- [ ] T034 [US1] Add POST /api/state/:id/mark handler to backend/src/api/state.js (depends on T031)
- [ ] T035 [US1] Add POST /api/state/:id/save handler to backend/src/api/state.js
- [ ] T036 [US1] Wire routes in backend/src/api/routes.js (depends on T032-T035)

**Frontend Grid UI:**
- [ ] T037 [P] [US1] Create frontend/css/grid.css with grid cell styles (unknown, confirmed, eliminated)
- [ ] T038 [US1] Create frontend/js/grid.js with grid rendering from puzzle data
- [ ] T039 [US1] Add cell click handling to frontend/js/grid.js (cycle states)
- [ ] T040 [US1] Add propagation display to frontend/js/grid.js (update multiple cells from API response)
- [ ] T041 [US1] Create frontend/js/app.js with load/save/reload workflow
- [ ] T042 [US1] Update frontend/index.html with grid container and file controls

**Checkpoint**: Thin-slice demo working - load, mark, propagate, save, reload

---

## Phase 4: User Story 2 - Create or Import Puzzle (Priority: P2)

**Goal**: Create new puzzle or import from file, validate structure

**Independent Test**: Create 3-category puzzle through UI or import valid JSON, verify grid displays correctly

### Tests for User Story 2

- [ ] T043 [P] [US2] Contract test for POST /api/puzzles in backend/tests/contract/api.test.js
- [ ] T044 [P] [US2] Contract test for POST /api/puzzles/import in backend/tests/contract/api.test.js
- [ ] T045 [P] [US2] Unit test for puzzle validation in backend/tests/unit/validation.test.js

### Implementation for User Story 2

- [ ] T046 [US2] Add puzzle validation logic to backend/src/utils/validation.js
- [ ] T047 [US2] Add POST /api/puzzles handler to backend/src/api/puzzles.js
- [ ] T048 [US2] Add POST /api/puzzles/import handler to backend/src/api/puzzles.js
- [ ] T049 [US2] Add GET /api/puzzles (list) handler to backend/src/api/puzzles.js
- [ ] T050 [P] [US2] Create frontend/css/components.css with form and modal styles
- [ ] T051 [US2] Create frontend/js/ui.js with UI helper components (modals, forms)
- [ ] T052 [US2] Add puzzle creation form to frontend/index.html
- [ ] T053 [US2] Add file import UI to frontend/index.html
- [ ] T054 [US2] Add puzzle list/selection UI to frontend/index.html
- [ ] T055 [US2] Wire import/create handlers in frontend/js/app.js

**Checkpoint**: Users can create or import puzzles

---

## Phase 5: User Story 3 - Interactive Grid Annotation (Priority: P2)

**Goal**: Clear visual feedback for cell states, smooth interaction

**Independent Test**: Open puzzle, cycle cell through all states, verify visual distinction

### Tests for User Story 3

- [ ] T056 [P] [US3] Unit test for cell state cycling in backend/tests/unit/grid.test.js

### Implementation for User Story 3

- [ ] T057 [US3] Enhance frontend/css/grid.css with hover states and transitions
- [ ] T058 [US3] Add visual icons/symbols for confirmed (checkmark) and eliminated (X) in frontend/js/grid.js
- [ ] T059 [US3] Add keyboard navigation support to frontend/js/grid.js
- [ ] T060 [US3] Add cell state tooltip/legend to frontend/index.html

**Checkpoint**: Grid interaction is clear and intuitive

---

## Phase 6: User Story 4 - Constraint Enforcement and Validation (Priority: P2)

**Goal**: Prevent logical inconsistencies, warn on invalid markings

**Independent Test**: Try to mark two cells in same row as confirmed, verify warning/prevention

### Tests for User Story 4

- [ ] T061 [P] [US4] Unit test for inconsistency detection in backend/tests/unit/constraints.test.js
- [ ] T062 [P] [US4] Integration test for validation workflow in backend/tests/integration/engine.test.js

### Implementation for User Story 4

- [ ] T063 [US4] Add inconsistency detection to backend/src/engine/constraints.js
- [ ] T064 [US4] Add warnings array to mark response in backend/src/api/state.js
- [ ] T065 [US4] Add warning display UI to frontend/js/grid.js
- [ ] T066 [US4] Add validation feedback styling to frontend/css/grid.css

**Checkpoint**: System prevents obvious logical errors

---

## Phase 7: User Story 5 - View Clues While Solving (Priority: P3)

**Goal**: Display clues alongside grid

**Independent Test**: Load puzzle with clues, verify all clues visible while grid is displayed

### Implementation for User Story 5

- [ ] T067 [P] [US5] Add clues panel styles to frontend/css/components.css
- [ ] T068 [US5] Create clues panel component in frontend/js/ui.js
- [ ] T069 [US5] Add clues panel to frontend/index.html layout
- [ ] T070 [US5] Wire clues display in frontend/js/app.js

**Checkpoint**: Clues visible during puzzle solving

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T071 [P] Update README.md with complete setup, run, and usage instructions
- [ ] T072 [P] Create manual test plan at frontend/tests/manual-test-plan.md
- [ ] T073 Run ESLint and fix any issues
- [ ] T074 Run all Jest tests and ensure passing
- [ ] T075 Verify thin-slice demo works end-to-end
- [ ] T076 Add error handling for file I/O edge cases
- [ ] T077 Add browser compatibility notes to README.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-7)**: All depend on Foundational phase completion
  - US1 (P1) must complete first (thin-slice milestone)
  - US2-US4 (P2) can proceed after US1
  - US5 (P3) can proceed after US1
- **Polish (Phase 8)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational - No dependencies on other stories - CRITICAL PATH
- **User Story 2 (P2)**: Can start after US1 - Uses storage and validation from US1
- **User Story 3 (P2)**: Can start after US1 - Enhances grid from US1
- **User Story 4 (P2)**: Can start after US1 - Extends constraint engine from US1
- **User Story 5 (P3)**: Can start after US1 - Adds to UI from US1

### Within Each User Story

- Tests MUST be written and FAIL before implementation (Red-Green-Refactor)
- Engine modules before API handlers
- API handlers before frontend components
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel
- All tests for a user story marked [P] can run in parallel
- Different user stories can be worked on in parallel after US1 completes

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1 (Thin-Slice)
4. **STOP and VALIDATE**: Test thin-slice demo end-to-end
5. Demo: Load puzzle, mark cell, see propagation, save, reload

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. User Story 1 → Test → Demo (Thin-Slice MVP!)
3. User Story 2 → Test → Demo (Create/Import)
4. User Story 3 → Test → Demo (Better UX)
5. User Story 4 → Test → Demo (Validation)
6. User Story 5 → Test → Demo (Clues)
7. Polish → Final MVP

---

## Task Summary

| Phase | Tasks | Parallel | Description |
|-------|-------|----------|-------------|
| 1. Setup | T001-T010 | 5 | Project structure and config |
| 2. Foundational | T011-T019 | 4 | Core infrastructure |
| 3. US1 (P1) | T020-T042 | 10 | Thin-slice demo |
| 4. US2 (P2) | T043-T055 | 4 | Create/Import puzzles |
| 5. US3 (P2) | T056-T060 | 1 | Grid annotation UX |
| 6. US4 (P2) | T061-T066 | 2 | Constraint validation |
| 7. US5 (P3) | T067-T070 | 1 | Clues display |
| 8. Polish | T071-T077 | 2 | Documentation and cleanup |

**Total**: 77 tasks

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing (Red-Green-Refactor per constitution)
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
