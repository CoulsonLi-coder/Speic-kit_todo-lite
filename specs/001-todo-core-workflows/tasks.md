# Tasks: Speic-kit_todo-lite Core Todo Flows

**Input**: Design documents from `/specs/001-todo-core-workflows/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md, contracts/todo-ui-contract.md

**Tests**: Tests are REQUIRED because the implementation plan explicitly requires automated coverage for新增、编辑、删除、完成状态切换、筛选、刷新恢复和 localStorage 持久化/恢复行为。

**Organization**: Tasks are grouped by user story so each story can be implemented, tested, and validated independently where the design allows.

**Constitution Note**:
- Do not add routes, backend APIs, sync scaffolding, theme switching, i18n, or future-facing extension points.
- Keep all `localStorage` access inside `src/features/todos/todoStorage.ts`.
- Use React built-in state only; do not add Redux, MobX, Zustand, Context, or validation libraries.
- Treat `specs/001-todo-core-workflows/quickstart.md` as the repeatable manual verification source.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the frontend toolchain and project skeleton defined in the implementation plan.

- [X] T001 Scaffold the Vite React TypeScript app and baseline scripts in package.json, index.html, tsconfig.json, tsconfig.app.json, vite.config.ts
- [X] T002 Configure linting and the Vitest jsdom environment in eslint.config.js, vitest.config.ts, tests/setup.ts
- [X] T003 [P] Create the application entry and global style entry points in src/main.tsx, src/app/App.tsx, src/styles/tokens.css, src/styles/reset.css, src/styles/app.css
- [X] T004 [P] Create the todo feature file skeleton in src/features/todos/TodoApp.tsx, src/features/todos/TodoComposer.tsx, src/features/todos/TodoFilters.tsx, src/features/todos/TodoList.tsx, src/features/todos/TodoItem.tsx, src/features/todos/types.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish the domain model, storage boundary, and shared test utilities that all user stories depend on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T005 Define todo domain, feedback, and editor state types with stable ID fields and same-timestamp ordering rules in src/features/todos/types.ts
- [X] T006 [P] Implement trim and length validation helpers for 1-200 character todo text in src/features/todos/todoValidation.ts
- [X] T007 [P] Implement feature-scoped localStorage load/save guards for missing keys, blocked storage, parse failures, invalid payloads, and write failures in src/features/todos/todoStorage.ts
- [X] T008 Establish the minimal top-level shell that renders TodoApp without owning feature logic in src/app/App.tsx and src/main.tsx
- [X] T009 [P] Add shared localStorage mocks and DOM assertion helpers for test files in tests/setup.ts

**Checkpoint**: Foundation ready; user story implementation can begin.

---

## Phase 3: User Story 1 - 在单页中记录和处理待办 (Priority: P1) 🎯 MVP

**Goal**: Deliver single-page create, edit, cancel-edit, delete, and complete/incomplete flows with validation, empty state, and visible feedback.

**Independent Test**: 在空列表状态下，用户可以在一个页面内新增至少 2 条待办，确认新条目默认以未完成状态创建并显示在列表顶部；随后修改其中 1 条内容、取消另 1 次编辑、尝试提交 201 个字符的内容并确认被拒绝、切换其中 1 条为已完成，再删除另一条；整个过程无需离开当前页面，并且界面始终反映最后一次成功保存的结果。

### Tests for User Story 1

> **NOTE**: Write these tests first and ensure they fail before implementation.

- [X] T010 [P] [US1] Add unit tests for trim, empty-input, and 200/201-character validation rules in tests/unit/todoValidation.test.ts
- [X] T011 [P] [US1] Add integration tests for create, edit, cancel edit, toggle complete, delete, and initial empty-state feedback in tests/integration/todo-app.test.tsx

### Implementation for User Story 1

- [X] T012 [US1] Implement CRUD state ownership, feedback lifecycle, and save-before-commit handlers in src/features/todos/TodoApp.tsx
- [X] T013 [P] [US1] Build create and inline-edit form behavior in src/features/todos/TodoComposer.tsx and src/features/todos/TodoItem.tsx
- [X] T014 [US1] Render ordered todo rows, completed presentation, empty state, and row action wiring in src/features/todos/TodoList.tsx and src/features/todos/TodoItem.tsx
- [X] T015 [US1] Apply CRUD, validation, empty-state, and feedback styling in src/styles/app.css and src/styles/tokens.css
- [X] T016 [US1] Record CRUD, cancel-edit, and validation walkthrough steps in specs/001-todo-core-workflows/quickstart.md

**Checkpoint**: User Story 1 is independently functional and testable.

---

## Phase 4: User Story 2 - 按状态快速整理待办 (Priority: P2)

**Goal**: Deliver all/incomplete/completed filtering, filter-empty states, and the hidden-new-item feedback flow without changing persisted data semantics.

**Independent Test**: 在已有至少 3 条待办且完成状态不同的情况下，用户切换全部、未完成、已完成三个筛选条件时，列表结果始终与筛选条件一致，并且不改变待办原始数据；当用户在“已完成”筛选下新建一条待办时，当前筛选保持不变，并能看到该条目因筛选条件未显示的可见反馈。

### Tests for User Story 2

> **NOTE**: Write these tests first and ensure they fail before implementation.

- [X] T017 [P] [US2] Add integration tests for all/incomplete/completed filters, filter-empty states, and hidden-new-item feedback in tests/integration/todo-filters.test.tsx

### Implementation for User Story 2

- [X] T018 [P] [US2] Implement filter controls and selected-state rendering in src/features/todos/TodoFilters.tsx
- [X] T019 [US2] Derive filtered todo visibility and filter-empty messaging in src/features/todos/TodoApp.tsx and src/features/todos/TodoList.tsx
- [X] T020 [US2] Handle filter-aware create and toggle transitions, including hidden newly created todos under the completed filter, in src/features/todos/TodoApp.tsx and src/features/todos/TodoComposer.tsx
- [X] T021 [US2] Style filter controls and filter-empty states in src/styles/app.css
- [X] T022 [US2] Record filter switching and hidden-item verification steps in specs/001-todo-core-workflows/quickstart.md

**Checkpoint**: User Stories 1 and 2 both work and remain independently verifiable.

---

## Phase 5: User Story 3 - 刷新后继续整理并在移动端正常使用 (Priority: P3)

**Goal**: Deliver startup persistence, corrupted/blocked storage recovery, write-failure rollback, and responsive desktop/mobile layout.

**Independent Test**: 用户先创建并修改多条待办，确认列表按创建时间倒序展示；刷新页面后，文本内容、完成状态和顺序仍在，且筛选重置为“全部”；随后在 360px 宽度下重复新增、编辑、完成、删除和筛选操作，确认主要控件可见且可操作；最后模拟一次本地写入失败，确认页面回退到最近一次成功保存的状态并显示错误提示。

### Tests for User Story 3

> **NOTE**: Write these tests first and ensure they fail before implementation.

- [X] T023 [P] [US3] Add unit tests for todoStorage load/save validation, corrupted payload recovery, blocked read/write behavior, and equal-timestamp ordering stability in tests/unit/todoStorage.test.ts
- [X] T024 [P] [US3] Add integration tests for persisted reload, filter reset on refresh, write-failure recovery, and retained draft input in tests/integration/todo-persistence.test.tsx

### Implementation for User Story 3

- [X] T025 [US3] Load persisted todos on startup with safe-default recovery and user-visible restore feedback in src/features/todos/TodoApp.tsx
- [X] T026 [US3] Finalize todoStorage schema validation, equal-timestamp tie-break handling, deterministic ordering, and blocked-storage handling in src/features/todos/todoStorage.ts
- [X] T027 [US3] Implement persistence-failure messaging and retry-friendly draft retention in src/features/todos/TodoApp.tsx, src/features/todos/TodoComposer.tsx, and src/features/todos/TodoItem.tsx
- [X] T028 [US3] Add 360px responsive layout, no-horizontal-scroll rules, and touch-friendly control sizing in src/styles/app.css and src/styles/tokens.css
- [X] T029 [US3] Record refresh persistence, corrupted storage, write-failure, and mobile-layout checks in specs/001-todo-core-workflows/quickstart.md, while keeping blocked-storage read verification documented under automated coverage notes

**Checkpoint**: All three user stories are functional and testable.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final cleanup and verification across all stories.

- [X] T030 Verify cross-story empty, validation, success, and recovery feedback copy remains consistent in src/features/todos/TodoApp.tsx and src/styles/app.css
- [X] T031 Remove unused scaffolding and keep src/app/App.tsx a minimal page shell in src/app/App.tsx, src/features/todos/, and package.json
- [X] T032 Align verification documentation, automated coverage notes, and commands in specs/001-todo-core-workflows/quickstart.md and package.json
- [X] T033 Review localStorage safety and recovery coverage against specs/001-todo-core-workflows/data-model.md, specs/001-todo-core-workflows/contracts/todo-ui-contract.md, and src/features/todos/todoStorage.ts
- [X] T034 Run npm run lint, npm run test -- --run, npm run build, and the specs/001-todo-core-workflows/quickstart.md manual checklist via package.json and specs/001-todo-core-workflows/quickstart.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; start immediately.
- **Foundational (Phase 2)**: Depends on Setup completion; blocks all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational completion.
- **User Story 2 (Phase 4)**: Depends on User Story 1 list and feedback surfaces being available.
- **User Story 3 (Phase 5)**: Depends on User Story 1 CRUD flow and User Story 2 filter behavior being in place.
- **Polish (Phase 6)**: Depends on all desired user stories being complete.

### User Story Dependencies

- **User Story 1 (P1)**: First deliverable and MVP; no story dependencies.
- **User Story 2 (P2)**: Extends the list surface introduced in User Story 1.
- **User Story 3 (P3)**: Extends the CRUD and filter behavior from User Stories 1 and 2 with persistence and responsive behavior.

### Within Each User Story

- Tests MUST be written and fail before implementation tasks begin.
- State and validation wiring precede component integration.
- Core behavior precedes style and manual verification updates.
- Each story ends with a manual verification task tied to specs/001-todo-core-workflows/quickstart.md.

### Parallel Opportunities

- Phase 1 tasks marked `[P]` can run in parallel after T001/T002 establish the toolchain.
- Phase 2 tasks T006, T007, and T009 can run in parallel after T005 defines the shared domain terms.
- Within US1, T010 and T011 can run in parallel; T013 can proceed alongside T012 once the state contract is clear.
- Within US2, T017 and T018 can run in parallel; T021 can proceed after filter UI structure is stable.
- Within US3, T023 and T024 can run in parallel; T028 can proceed once the core surfaces exist.

---

## Parallel Example: User Story 1

```bash
# Parallel test work for User Story 1
T010 tests/unit/todoValidation.test.ts
T011 tests/integration/todo-app.test.tsx

# Parallel implementation work after state ownership is defined
T012 src/features/todos/TodoApp.tsx
T013 src/features/todos/TodoComposer.tsx + src/features/todos/TodoItem.tsx
```

## Parallel Example: User Story 2

```bash
# Parallel test and UI control work for User Story 2
T017 tests/integration/todo-filters.test.tsx
T018 src/features/todos/TodoFilters.tsx
```

## Parallel Example: User Story 3

```bash
# Parallel persistence test coverage for User Story 3
T023 tests/unit/todoStorage.test.ts
T024 tests/integration/todo-persistence.test.tsx

# Parallel implementation once persistence hooks are understood
T026 src/features/todos/todoStorage.ts
T028 src/styles/app.css + src/styles/tokens.css
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational.
3. Complete Phase 3: User Story 1.
4. Validate CRUD, validation, and empty-state behavior with T010-T016.
5. Demo the single-page todo MVP before moving to filters or persistence extras.

### Incremental Delivery

1. Setup + Foundational establish the minimal Vite/React shell, validation, and storage boundary.
2. Add User Story 1 to deliver the first usable local todo workflow.
3. Add User Story 2 to improve focus with state filters and hidden-item messaging.
4. Add User Story 3 to complete refresh persistence, recovery handling, and mobile layout.
5. Finish with Phase 6 cleanup and full verification.

### Parallel Team Strategy

1. One developer completes T001-T009.
2. After Phase 2, one developer can own US1 while another prepares US2 tests and filter UI.
3. Once US1 and US2 are stable, a third stream can implement persistence/mobile work in US3.

---

## Notes

- `[P]` means the task can run in parallel because it targets different files and does not depend on incomplete work.
- `[US1]`, `[US2]`, and `[US3]` map every story task back to the user story phases in spec.md.
- Every story includes explicit testing, UI-state handling, localStorage safety where relevant, and manual verification updates.
- No task introduces speculative backend, sync, theme, locale, or animation work.