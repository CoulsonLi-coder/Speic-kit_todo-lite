# Phase 0 Research: Speic-kit_todo-lite Core Todo Flows

## Decision 1: Use Vite + React + TypeScript without routing

- **Decision**: 使用 Vite 的 React + TypeScript 模板作为首版脚手架，不引入路由、SSR 或额外应用框架。
- **Rationale**: 当前产品只有一个单页待办场景，Vite 能以最小配置提供开发服务器、构建和测试兼容性；React + TypeScript 与用户指定技术栈一致，也能为输入约束和存储校验提供足够的类型约束。
- **Alternatives considered**:
  - Next.js: 对单页本地工具来说引入了不必要的框架约束和目录复杂度。
  - Create React App: 已不如 Vite 轻量，开发反馈速度和默认配置都更弱。
  - 纯 TypeScript + DOM API: 可以实现，但会增加手写状态同步和测试组织成本，不利于快速交付明确的交互状态。

## Decision 2: Keep state in TodoApp with React built-in state only

- **Decision**: 在 `TodoApp` 中用 `useState` 持有 `todos`、`filter`、新增/编辑草稿、当前编辑项和反馈信息；列表结果在渲染时派生，不引入 Context、`useReducer` 或外部状态库。
- **Rationale**: 当前只有一个 feature、一个页面和浅层组件树，状态所有权清晰。显式 props 和回调让 create/edit/delete/toggle/filter 行为最容易追踪，也符合宪章对可读性和最小状态模型的要求。
- **Alternatives considered**:
  - React Context: 组件层级不深，Context 会隐藏数据流而不是解决当前问题。
  - `useReducer`: 可以工作，但对这组简单 CRUD 事件会增加样板代码，收益不足。
  - Redux / MobX / Zustand: 超出首版规模，没有业务证据支持引入。

## Decision 3: Centralize persistence in one todoStorage module

- **Decision**: 所有 `localStorage` 访问都收敛到 `src/features/todos/todoStorage.ts`，暴露 `loadTodos()` 和 `saveTodos()`，在模块内执行 schema 校验、默认值回退，并统一处理读取阶段的缺失 key、解析失败、blocked storage / `SecurityError`，以及写入阶段的失败归一化。
- **Rationale**: 宪章要求本地持久化必须集中、可验证、可恢复。单一存储模块可以确保读取损坏数据或读取受阻时统一回退到安全默认状态，也便于针对写入失败做自动化与手工测试。
- **Alternatives considered**:
  - 在组件中直接读写 `localStorage`: 会把校验和错误恢复散落到多个 UI 文件里，违反宪章。
  - 引入 Zod 或 JSON schema 库: 当前数据结构只有 4 个字段，手写校验更直接，也能减少依赖。
  - 通过 `useEffect` 在状态变化后统一持久化: 写入失败时回滚更复杂，不如在事件处理器里先尝试保存再提交状态直接。

## Decision 4: Save before committing list mutations and preserve deterministic order

- **Decision**: 对新增、编辑、删除、完成状态切换这四类会改动列表的操作，在事件处理器中先生成候选 `nextTodos`，调用 `saveTodos(nextTodos)`；仅在保存成功后更新 `todos` 状态，保存失败则保留当前已保存状态并展示错误反馈。同时，`saveTodos()` 始终按当前显示顺序写出数组，`loadTodos()` 在 `createdAt` 相同的情况下保留持久化数组中的相对顺序，保证排序稳定。
- **Rationale**: 规格要求写入失败后页面回退到最近一次成功保存的状态，同时新增/编辑失败时保留用户输入。先保存后提交状态的流程可以天然满足这两个约束，不需要额外的回滚 effect 或快照管理；而把同时间戳条目的 tie-break 固定为持久化数组顺序，可以避免刷新后排序抖动。
- **Alternatives considered**:
  - 先更新 UI 再在 effect 中持久化: 需要额外的回滚机制，逻辑更绕。
  - 维护双份列表状态（当前态 + 已保存态）: 对首版是多余复杂度。

## Decision 5: Use plain CSS with one responsive layout layer

- **Decision**: 使用 `src/styles/tokens.css`、`reset.css` 和 `app.css` 组织样式，通过一个 360px 移动端断点完成布局适配，不引入 CSS-in-JS、Tailwind 或组件库。
- **Rationale**: 用户明确要求简单 CSS 和务实方案。当前界面只有一个页面和少量交互状态，用普通 CSS 足以覆盖空状态、错误提示、列表项完成态以及移动端布局，并且更容易调试。
- **Alternatives considered**:
  - Tailwind CSS: 会增加配置和类名密度，超出当前需求。
  - Material UI / Ant Design: 体积与抽象都过重。
  - CSS Modules: 可以使用，但首版只有少量样式文件，全局命名配合 feature 作用域即可满足可维护性。

## Decision 6: Use integration-first testing with focused storage and validation unit tests

- **Decision**: 测试栈采用 Vitest + React Testing Library + user-event + jest-dom，使用少量按行为拆分的集成测试文件覆盖核心 CRUD、筛选与持久化流程，并用单元测试覆盖 `todoValidation.ts` 和 `todoStorage.ts`。
- **Rationale**: 规格中的核心价值体现在真实交互流程，而不是孤立函数。按行为拆分的集成测试既能验证新增、编辑、删除、完成切换、筛选、刷新恢复与错误提示协同工作，又不会把所有断言塞进一个过大的测试文件；校验和存储模块则适合用单元测试精确覆盖边界、读取受阻和异常。
- **Alternatives considered**:
  - Playwright / Cypress: 对本地单页工具来说成本过高，当前无需端到端浏览器层自动化。
  - 只写单元测试: 无法高效证明交互状态和反馈是否符合规格。
  - 完全依赖手工验证: 对写入失败、损坏数据等高风险路径保障不足。
