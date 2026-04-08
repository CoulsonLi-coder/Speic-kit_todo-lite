---

description: "Task list template for feature implementation"
---

# Tasks: [FEATURE NAME]

**Input**: Design documents from `/specs/[###-feature-name]/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: The examples below include test tasks. Tests are OPTIONAL - only include them if explicitly requested in the feature specification.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

**Constitution Note**:
- Do not create speculative tasks for future-only capabilities, scaffolding, or
  extension points.
- Every implementation task MUST map to a user story, acceptance scenario, or
  constitution evidence item already present in spec.md or plan.md.
- Add explicit tasks for empty, loading, error-recovery, localStorage safety,
  and manual verification whenever those concerns are relevant.
- Any new dependency, shared state solution, or new abstraction MUST appear as
  justified work in the plan before it becomes an implementation task.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Default frontend layout**: `src/app/`, `src/components/`, `src/features/`, `src/lib/`, `src/state/`, `src/storage/`, `tests/`
- **Feature colocation**: Prefer `src/features/<feature>/` when the code serves one feature only
- **Manual verification**: Keep repeatable walkthroughs in `tests/manual/` or reference `specs/[###-feature-name]/quickstart.md`
- Paths shown below assume the repository's frontend-only structure - justify any deviation in plan.md

<!-- 
  ============================================================================
  IMPORTANT: The tasks below are SAMPLE TASKS for illustration purposes only.
  
  The /speckit.tasks command MUST replace these with actual tasks based on:
  - User stories from spec.md (with their priorities P1, P2, P3...)
  - Feature requirements from plan.md
  - Entities from data-model.md
  - Endpoints from contracts/
  
  Tasks MUST be organized by user story so each story can be:
  - Implemented independently
  - Tested independently
  - Delivered as an MVP increment
  
  DO NOT keep these sample tasks in the generated tasks.md file.
  ============================================================================
-->

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Create frontend project structure per implementation plan
- [ ] T002 Initialize the minimal toolchain and document dependency necessity in package.json and docs/dependency-notes.md
- [ ] T003 [P] Configure linting, formatting, and local verification scripts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

Examples of foundational tasks (adjust based on your project):

- [ ] T004 Establish the application shell and route or view structure in src/app/
- [ ] T005 [P] Implement safe localStorage helpers with validation and fallback behavior in src/storage/[feature]_storage.ts
- [ ] T006 [P] Define the simplest viable shared state ownership in src/state/ or the relevant feature module
- [ ] T007 Create shared empty, loading, and error state UI primitives in src/components/states/
- [ ] T008 Document manual verification flow for the core journey in tests/manual/[feature].md
- [ ] T009 Setup environment and browser capability guards only if the feature requires them

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - [Title] (Priority: P1) 🎯 MVP

**Goal**: [Brief description of what this story delivers]

**Independent Test**: [How to verify this story works on its own]

### Tests for User Story 1 (OPTIONAL - only if tests requested) ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [ ] T010 [P] [US1] Unit test for feature logic or storage parsing in tests/unit/[name].test.ts
- [ ] T011 [P] [US1] Integration test for the primary user journey in tests/integration/[name].test.ts

### Implementation for User Story 1

- [ ] T012 [P] [US1] Create feature types and selectors in src/features/[feature]/types.ts
- [ ] T013 [P] [US1] Build empty, loading, success, and error UI states in src/features/[feature]/components/[feature]_states.tsx
- [ ] T014 [US1] Implement feature state and actions in src/features/[feature]/state.ts
- [ ] T015 [US1] Implement the primary user flow in src/features/[feature]/[feature].tsx
- [ ] T016 [US1] Add localStorage validation and recovery in src/storage/[feature]_storage.ts
- [ ] T017 [US1] Record manual verification steps in tests/manual/[feature].md

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - [Title] (Priority: P2)

**Goal**: [Brief description of what this story delivers]

**Independent Test**: [How to verify this story works on its own]

### Tests for User Story 2 (OPTIONAL - only if tests requested) ⚠️

- [ ] T018 [P] [US2] Unit test for the new feature logic in tests/unit/[name].test.ts
- [ ] T019 [P] [US2] Integration test for the user journey in tests/integration/[name].test.ts

### Implementation for User Story 2

- [ ] T020 [P] [US2] Create feature-specific types or utilities in src/features/[feature]/types.ts
- [ ] T021 [US2] Implement feature state transitions in src/features/[feature]/state.ts
- [ ] T022 [US2] Implement the UI flow in src/features/[feature]/[feature].tsx
- [ ] T023 [US2] Add persistence, UI-state, and verification updates for integration with User Story 1 if needed

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - [Title] (Priority: P3)

**Goal**: [Brief description of what this story delivers]

**Independent Test**: [How to verify this story works on its own]

### Tests for User Story 3 (OPTIONAL - only if tests requested) ⚠️

- [ ] T024 [P] [US3] Unit test for the added logic in tests/unit/[name].test.ts
- [ ] T025 [P] [US3] Integration test for the user journey in tests/integration/[name].test.ts

### Implementation for User Story 3

- [ ] T026 [P] [US3] Create feature-specific types or helpers in src/features/[feature]/types.ts
- [ ] T027 [US3] Implement supporting state and persistence logic in src/features/[feature]/state.ts
- [ ] T028 [US3] Implement the UI feature flow in src/features/[feature]/[feature].tsx

**Checkpoint**: All user stories should now be independently functional

---

[Add more user story phases as needed, following the same pattern]

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] TXXX [P] Documentation updates in docs/ or specs/[###-feature-name]/
- [ ] TXXX Remove unused abstractions, dead code, and unjustified dependencies
- [ ] TXXX Verify cross-story empty, loading, and error-recovery behavior
- [ ] TXXX [P] Add extra unit tests if requested in tests/unit/
- [ ] TXXX Review localStorage safety, migration, and recovery behavior
- [ ] TXXX Run manual verification from tests/manual/ or quickstart.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - May integrate with US1 but should be independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - May integrate with US1/US2 but should be independently testable

### Within Each User Story

- Tests (if included) MUST be written and FAIL before implementation
- Models before services
- Services before endpoints
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- All tests for a user story marked [P] can run in parallel
- Models within a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch all tests for User Story 1 together (if tests requested):
Task: "Contract test for [endpoint] in tests/contract/test_[name].py"
Task: "Integration test for [user journey] in tests/integration/test_[name].py"

# Launch all models for User Story 1 together:
Task: "Create [Entity1] model in src/models/[entity1].py"
Task: "Create [Entity2] model in src/models/[entity2].py"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Story 2
   - Developer C: User Story 3
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Every important logic change should include at least one manual verification task
- Persistence changes should include explicit validation and recovery tasks
- Verify tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, speculative future work, or cross-story dependencies that break independence
