# Implementation Plan: Speic-kit_todo-lite Core Todo Flows

**Branch**: `[001-todo-core-workflows]` | **Date**: 2026-04-07 | **Spec**: `/specs/001-todo-core-workflows/spec.md`
**Input**: Feature specification from `/specs/001-todo-core-workflows/spec.md`

## Summary

交付一个基于 Vite + React + TypeScript 的单页本地待办应用首版，覆盖新增、编辑、删除、完成状态切换、状态筛选、刷新后保留数据，以及本地存储异常恢复。实现上采用单功能切片结构，在 `TodoApp` 组件中使用 React 内置状态管理核心列表与筛选状态，所有 `localStorage` 访问收敛到一个 feature-scoped 存储模块，样式使用简单 CSS 完成桌面端与移动端布局，测试以 Vitest + React Testing Library 的集成测试为主，并补充本地存储恢复与写入失败场景的单元/手工验证。

## Technical Context

**Language/Version**: TypeScript 5.x, React 19.x, Vite 7.x  
**Primary Dependencies**: react, react-dom, vite, @vitejs/plugin-react, vitest, jsdom, @testing-library/react, @testing-library/user-event, @testing-library/jest-dom  
**Storage**: browser `localStorage` via a single feature-scoped storage module  
**State Management**: React `useState` in `TodoApp` for `todos`, `filter`, create/edit drafts, editing target, and feedback message; filtered rows derived during render  
**Local Storage Keys**: `todo_items`  
**Testing**: Vitest + React Testing Library + user-event + jest-dom; integration-first tests plus focused storage/validation unit tests  
**Manual Verification**: `specs/001-todo-core-workflows/quickstart.md`  
**Target Platform**: modern desktop and mobile browsers with standard `localStorage` support  
**Project Type**: frontend web app for a single local user  
**Performance Goals**: No separate performance release gate for v1 beyond passing the defined functional checks, storage recovery checks, and 360px layout verification on modern browsers  
**Constraints**: no backend, no remote sync, no Redux/MobX, no heavy UI framework, no i18n, no theme switching, no complex animation, local-only persistence with safe recovery on invalid data or blocked writes  
**Scale/Scope**: single route, single feature slice, one persisted todo collection, browser-only data, shallow component tree, no cross-feature shared state  

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Evidence | Notes / Exception |
|-----------|--------|----------|-------------------|
| I. Value Before Speculation | PASS | `spec.md` Current User Value, Out of Scope, Acceptance Scenarios, Success Criteria; Summary | 仅规划当前待办首版，不引入未来同步、多用户或主题扩展层 |
| II. Readability Over Abstraction | PASS | Project Structure, Structure Decision, `research.md` | 结构按 todo feature 聚合，只保留当前需要的组件、验证和存储模块 |
| III. Lean State, Lean Dependencies | PASS | Technical Context State Management, Primary Dependencies, `research.md` | 使用 `useState` 和浅层回调，测试库之外无额外状态/校验依赖 |
| IV. Explicit Interaction States | PASS | `spec.md` Interaction State Matrix, `quickstart.md` | 所有正常、空状态、成功和错误恢复状态已在规格中定义；loading 明确为 N/A |
| V. Verifiable Local Data Safety | PASS | `spec.md` Persistence Impact, `data-model.md`, `quickstart.md` | 单一 `todoStorage` 模块负责读写、blocked-storage 防护、校验和恢复；quickstart 覆盖损坏数据与写入失败，自动化测试覆盖读取受阻回退 |

Post-design re-check: all principles remain `PASS` after research and design output generation; no exceptions are required.

## Project Structure

### Documentation (this feature)

```text
specs/001-todo-core-workflows/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── todo-ui-contract.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── main.tsx
├── app/
│   └── App.tsx
├── features/
│   └── todos/
│       ├── TodoApp.tsx
│       ├── TodoComposer.tsx
│       ├── TodoFilters.tsx
│       ├── TodoList.tsx
│       ├── TodoItem.tsx
│       ├── todoStorage.ts
│       ├── todoValidation.ts
│       └── types.ts
└── styles/
    ├── tokens.css
    ├── reset.css
    └── app.css

public/

tests/
├── setup.ts
├── integration/
│   ├── todo-app.test.tsx
│   ├── todo-filters.test.tsx
│   └── todo-persistence.test.tsx
├── unit/
│   ├── todoStorage.test.ts
│   └── todoValidation.test.ts
```

**Structure Decision**: 仓库当前没有源码，因此首版直接建立一个最小前端结构：`src/app` 只保留应用入口，所有待办逻辑集中在 `src/features/todos`，避免新增 `state/`、`hooks/`、`lib/` 这类泛化目录。`todoStorage.ts` 是唯一允许触达 `localStorage` 的模块，用于满足宪章对本地数据安全的要求；`todoValidation.ts` 保留纯函数校验，便于单元测试复用；自动化测试按核心流、筛选流和持久化流拆分为少量集成/单元文件；手工验证统一保留在 `specs/001-todo-core-workflows/quickstart.md`，不再单独维护 `tests/manual/` 文档。

## Complexity Tracking

当前没有宪章违规项，也不需要为未来扩展性引入额外抽象层。本节留空。

## Phase 0 Research Summary

- 采用 Vite + React + TypeScript 作为最小可落地脚手架，不引入路由或 SSR。
- 采用 `TodoApp` 持有核心状态、子组件通过显式 props/回调通信的模式，避免 Context 和外部状态库。
- `localStorage` 通过 feature-scoped 存储模块读写；读取阶段显式处理缺失 key、损坏数据和 blocked storage，写入阶段在保存成功后再提交列表状态，失败时保留最近一次成功保存的列表状态。
- 使用简单 CSS 和 360px 断点处理移动端，不引入 Tailwind、MUI 等重量级 UI 方案。
- 测试采用“集成优先、单元补足”的策略，重点覆盖核心流和本地存储恢复/失败路径。

## Phase 1 Design Summary

- 数据模型包含 `TodoItem`、`TodoFilter`、`EditorState` 和 `FeedbackMessage`，其中只有 `TodoItem` 持久化。
- UI contract 明确单页交互面、控件责任、成功/失败反馈和持久化边界，减少实现时的解释空间。
- `quickstart.md` 提供自动化命令和手工验证步骤，并与任务清单对齐，覆盖 CRUD、取消编辑、筛选切换、隐藏新建条目提示、刷新后筛选重置、损坏数据恢复、读取受阻回退、写入失败回退和 360px 布局。

## Implementation Strategy

1. 使用 Vite React TypeScript 模板初始化应用，并接入 Vitest/RTL 所需配置。
2. 实现 `TodoApp`、输入/列表/筛选/条目组件，以及 `todoValidation.ts` 和 `todoStorage.ts`。
3. 用简单 CSS 完成单页布局、交互状态、桌面端和移动端样式。
4. 编写集成测试覆盖新增、编辑、取消编辑、删除、完成切换、筛选、刷新恢复和写入失败；编写单元测试覆盖校验、读取受阻回退、写入失败和稳定排序规则。
5. 按 `quickstart.md` 执行手工验证并记录结果。

