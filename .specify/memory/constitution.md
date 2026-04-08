<!--
Sync Impact Report
Version change: 1.1.0 -> 1.2.0
Modified principles:
- I. Value Before Speculation -> I. Value Before Speculation (rewritten as a pass/fail gate)
- II. Readability Over Abstraction -> II. Readability Over Abstraction (rewritten as a pass/fail gate)
- III. Lean State, Lean Dependencies -> III. Lean State, Lean Dependencies (rewritten as a pass/fail gate)
- IV. Explicit Interaction States -> IV. Explicit Interaction States (rewritten as a pass/fail gate)
- V. Verifiable Local Data Safety -> V. Verifiable Local Data Safety (rewritten as a pass/fail gate)
Added sections:
- None
Removed sections:
- None
Templates requiring updates:
- ✅ .specify/templates/plan-template.md
- ✅ .specify/templates/spec-template.md
- ✅ .specify/templates/tasks-template.md
- ✅ .specify/templates/checklist-template.md
- ✅ .github/agents/speckit.checklist.agent.md
Follow-up TODOs:
- ⚠ .specify/templates/commands/*.md is not present in this repository; command behavior is defined under .github/prompts/ and .github/agents/.
-->

# Speic-kit_todo-lite Constitution

## Core Principles

### I. Value Before Speculation

A change passes this principle only when all conditions below are true:

- `spec.md` states the current single-user problem and the immediate value
  delivered now.
- `spec.md` includes at least one independently testable acceptance scenario
  and one measurable success criterion.
- `spec.md` or `plan.md` lists what is explicitly out of scope for this change.
- `tasks.md` contains no task whose only purpose is future extensibility,
  future configuration, backend readiness, sync readiness, or multi-user
  readiness.

A change fails this principle if it introduces feature flags, generic extension
points, backend or sync scaffolding, multi-user support, or speculative
configuration without an acceptance criterion that requires it now.

Required evidence: `Current User Value`, `Out of Scope`, `Acceptance
Scenarios`, `Success Criteria`, and task-to-scope traceability.

Rationale: this repository serves a personal local todo application, so extra
extensibility and speculative scope cost more than later focused refactoring.

### II. Readability Over Abstraction

A change passes this principle only when all conditions below are true:

- Each new file, hook, helper, wrapper, or layer has one concrete
  responsibility named in `plan.md` or `tasks.md`.
- A new abstraction satisfies at least one of these checks: it removes
  duplicated logic already present in at least two places, it is used by at
  least two concrete call sites in the same change, or it isolates storage or
  parsing boundaries that require separate validation.
- New file and directory names are domain-specific. Standalone generic names
  such as `utils`, `helpers`, `manager`, `base`, `common`, and `misc` are not
  allowed for new modules.

A change fails this principle if it adds a single-caller abstraction with no
documented duplication, adds a generic wrapper for style consistency alone, or
pushes user-flow logic behind extra indirection without recording the reason in
`Complexity Tracking`.

Required evidence: `Structure Decision`, `Complexity Tracking`, and explicit
module responsibilities in `tasks.md`.

Rationale: a small frontend-only application stays maintainable by making the
real behavior obvious instead of hiding it behind premature structure.

### III. Lean State, Lean Dependencies

A change passes this principle only when all conditions below are true:

- `plan.md` records the chosen state model as one of: local component state,
  lifted state, context, or external store.
- If context or an external store is chosen, `plan.md` explains why local or
  lifted state would make ownership unclear for the current feature.
- Every new dependency records package name, exact problem solved, simpler
  browser or existing-project alternative rejected, and concrete usage scope.

A change fails this principle if it introduces context or an external store for
a single screen or single feature subtree without a documented ownership
problem, or if it adds a dependency for a trivial helper that the browser or
current dependency set already covers.

Required evidence: `State Management`, dependency justification, and any
exception noted in `Complexity Tracking`.

Rationale: frontend complexity in a single-user local app usually comes from
overbuilt state models and unnecessary packages rather than the feature itself.

### IV. Explicit Interaction States

A change passes this principle only when all applicable interaction states are
specified before implementation:

- For each changed screen, dialog, or interaction, `spec.md` lists normal,
  empty, success, and error-recovery states.
- If the interaction performs asynchronous work, deferred initialization, or
  noticeable processing, `spec.md` also lists a loading or pending state.
- If a state does not apply, `spec.md` marks it `N/A` and gives the reason.
- `tasks.md` includes implementation or verification work for every applicable
  state.

A change fails this principle if a foreseeable user state has no specified UI,
if a user action can fail without recovery guidance, or if loading behavior is
omitted for a non-immediate interaction.

Required evidence: `Interaction State Matrix`, acceptance scenarios, and
state-specific tasks or verification steps.

Rationale: local tools feel unreliable when UI state transitions are unclear,
even if the underlying logic is simple.

### V. Verifiable Local Data Safety

A change passes this principle only when all conditions below are true:

- Any feature that reads or writes `localStorage` documents key name, stored
  fields, write triggers, default value, validation rule, and recovery
  behavior.
- All `localStorage` access runs through one feature-scoped storage module; the
  same feature does not scatter inline reads or writes across multiple UI files.
- Missing keys, blocked storage, parse failures, and invalid payloads fall back
  to a safe default and MUST NOT crash the app.
- Changes affecting create, edit, complete, delete, reorder, filter, or
  persistence logic include manual verification steps and at least one task or
  quickstart entry that exercises recovery behavior.

A change fails this principle if it stores secrets, credentials, unrelated
future-facing data, omits corruption handling, or leaves spec, plan, tasks,
and implementation describing different persistence behavior.

Required evidence: `Persistence Impact`, storage-module path, recovery rules,
and manual verification steps.

Rationale: this project has no backend safety net, so client persistence and
behavior validation must be explicit and recoverable.

## Product Context

- Speic-kit_todo-lite is a browser-based personal todo web application for a
  single user.
- Repository scope excludes backend services, remote sync, collaboration,
  multi-account behavior, and server-side persistence unless a future
  amendment changes product scope.
- Browser localStorage is the default persistence boundary; features that touch
  persistence MUST remain usable without network access and MUST document their
  storage keys, data shape, and recovery behavior.

## Workflow & Review Gates

- `spec.md` MUST provide these evidence items when relevant: `Current User
  Value`, `Out of Scope`, `Acceptance Scenarios`, `Interaction State Matrix`,
  `Persistence Impact`, and `Dependency & Abstraction Justification`.
- `plan.md` MUST fill `Constitution Check` with one row per principle using
  `PASS`, `FAIL`, `N/A`, or `EXCEPTION`, plus evidence references.
- `tasks.md` MUST map work to acceptance criteria and include explicit tasks
  for every applicable UI state, storage validation or recovery behavior, and
  manual verification of important logic.
- Generated checklists MUST treat these principles as requirement-quality gates
  and phrase them so a reviewer can mark each one passed or failed.
- Reviews MUST fail when required evidence is missing or when any principle is
  marked `FAIL` without a documented exception.

## Governance

This constitution is the sole source of project-wide development policy. The
1.2.0 amendment keeps the same principle intent as 1.1.0 but rewrites it into
direct review gates with explicit evidence requirements.

Amendments MUST update `.specify/memory/constitution.md`, include a Sync Impact
Report, and apply all required template and agent-guidance updates in the same
change. Semantic versioning applies to this document: MAJOR for incompatible
removal or redefinition of a ratified principle, MINOR for a new principle or
material governance expansion, and PATCH for clarifications that do not change
enforcement.

Every compliance review MUST evaluate each principle as pass or fail using the
required evidence named above. Any exception MUST be documented in the active
plan before implementation starts and MUST name the simpler rejected option.

**Version**: 1.2.0 | **Ratified**: 2026-04-07 | **Last Amended**: 2026-04-07
