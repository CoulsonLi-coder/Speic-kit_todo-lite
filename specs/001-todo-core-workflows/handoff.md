# Handoff Record

## Feature Summary

本次交接的 feature 是 `001-todo-core-workflows`，对应 `Speic-kit_todo-lite` 的首版本地待办应用。

这次实现最终交付了以下能力：

- 单页待办录入与整理流程：新增、编辑、取消编辑、删除、完成状态切换
- 三种筛选视图：`All`、`Incomplete`、`Completed`
- 基于 `localStorage` 的本地持久化、损坏数据恢复、写入失败回退与草稿保留
- 桌面端与移动端共用的一套简单 CSS 布局，重点验证了 `360px` 宽度下的可用性
- 自动化测试、手工 quickstart 验证、交付前审查记录

当前状态：

- `tasks.md` 中 `T001` 到 `T034` 已全部完成
- `npm run lint`、`npm run test -- --run`、`npm run build` 已通过
- `quickstart.md` 的 1 到 7 节人工验证已完成
- `review.md` 结论为“允许进入交付”

## Why This Exists

这个 feature 要解决的问题是：单用户的待办记录分散、难以快速整理，且刷新页面后不应丢失整理上下文。

因此首版只聚焦当前最小可用价值：

- 在一个页面里集中记录和管理待办事项
- 不依赖后端、账号体系或网络连接
- 用最小复杂度覆盖高频操作和可恢复的本地持久化

明确不在本次范围内的内容：

- 多用户
- 云同步或远程存储
- 登录注册
- 标签系统
- 拖拽排序
- 主题切换、国际化、复杂动画

## Key Design Decisions

- 使用 `Vite + React + TypeScript` 搭建最小单页前端，不引入路由、SSR 或后端结构。
- 采用 `TodoApp` 作为 feature 的单一状态拥有者，使用 React 内置 `useState` 管理 `todos`、`filter`、草稿、编辑状态和反馈消息，不引入 Context、Redux、MobX、Zustand 等额外状态层。
- 所有 `localStorage` 访问集中在 `src/features/todos/todoStorage.ts`，避免 UI 层散落读写逻辑。
- 所有会变更列表的数据操作都采用“先保存、后提交状态”的 save-before-commit 流程，防止写入失败时页面停留在部分更新状态。
- 样式采用普通 CSS 和少量 design tokens，不引入 UI 框架；用 `360px` 断点和 `44px` 触达尺寸覆盖移动端最小可用场景。
- 测试策略采用“集成优先、单元补足”：
  - 集成测试验证用户流程和可见反馈
  - 单元测试验证文本校验与持久化边界条件

## Main Files Changed

- `package.json`
  - 定义运行、构建、lint、test 脚本
  - 固定本项目使用的 React、Vite、Vitest、ESLint、RTL 依赖

- `src/app/App.tsx`
  - 保持最小页面壳，仅渲染 `TodoApp`

- `src/main.tsx`
  - 应用入口，挂载 React 根节点并引入全局样式

- `src/features/todos/TodoApp.tsx`
  - feature 主控制器
  - 持有核心状态
  - 处理新增、编辑、取消编辑、删除、完成切换、筛选和用户反馈
  - 统一实现 save-before-commit 的回退逻辑

- `src/features/todos/todoStorage.ts`
  - 唯一允许触达 `localStorage` 的模块
  - 定义 `todo_items` key
  - 负责读写、结构校验、稳定排序、损坏数据恢复和写入失败结果归一化

- `src/features/todos/todoValidation.ts`
  - 负责文本 trim 和 `1..200` 字符校验

- `src/features/todos/TodoComposer.tsx`
  - 新增待办输入区域

- `src/features/todos/TodoFilters.tsx`
  - `All / Incomplete / Completed` 三个筛选按钮

- `src/features/todos/TodoList.tsx`
  - 待办列表渲染和空状态文案分发

- `src/features/todos/TodoItem.tsx`
  - 单条待办的展示、完成切换、编辑态、删除操作

- `src/styles/tokens.css`
  - 颜色、间距、圆角、阴影、触达尺寸等 token

- `src/styles/app.css`
  - 页面布局、交互反馈、列表样式、完成态样式、响应式规则

- `tests/integration/todo-app.test.tsx`
  - CRUD 主流程、空状态、200/201 字符边界

- `tests/integration/todo-filters.test.tsx`
  - 筛选、筛选空状态、已完成筛选下新建条目隐藏提示

- `tests/integration/todo-persistence.test.tsx`
  - 刷新恢复、筛选重置、损坏数据恢复、写入失败保留草稿

- `tests/unit/todoStorage.test.ts`
  - 持久化读写、损坏数据回退、blocked storage、稳定排序

- `tests/unit/todoValidation.test.ts`
  - trim、空输入、长度边界

- `specs/001-todo-core-workflows/quickstart.md`
  - 运行方式、自动化验证、人工验收步骤、最终验证记录

- `specs/001-todo-core-workflows/review.md`
  - 交付前审查记录、非阻塞问题与后续建议

## How To Run

在项目根目录执行：

```bash
npm install
npm run dev -- --host 127.0.0.1 --port 4173
```

然后在浏览器打开：

```text
http://127.0.0.1:4173/
```

常用脚本：

```bash
npm run lint
npm run test -- --run
npm run build
npm run preview
```

说明：

- `dev` 用于本地开发和浏览器人工验证
- `test -- --run` 用于一次性执行全部 Vitest 用例
- `build` 会先跑 TypeScript 编译再跑 Vite 构建
- `preview` 只在你想验证生产构建产物时使用

## How To Validate

最小验证流程可以按下面顺序执行：

### 1. 自动化验证

执行：

```bash
npm run lint
npm run test -- --run
npm run build
```

预期：

- lint 无报错
- 测试全部通过
- 生产构建成功

### 2. 关键交互验证

- 打开页面后确认初始为空状态
- 新增两条待办，确认新条目插入顶部，默认未完成
- 编辑其中一条并保存，确认文本更新且顺序不变
- 再次编辑后取消，确认已保存文本不变
- 标记一条为完成，再恢复为未完成
- 删除一条，确认立即从列表消失

### 3. 筛选验证

- 准备至少一条已完成和一条未完成待办
- 切到 `Incomplete`，确认只显示未完成
- 切到 `Completed`，确认只显示已完成
- 在 `Completed` 筛选下新增一条待办，确认当前筛选保持不变，新条目不显示，并出现隐藏提示
- 切回 `All`，确认新条目可见

### 4. localStorage 持久化验证

- 保持多条待办和不同完成状态
- 在非 `All` 筛选下刷新页面
- 确认文本、完成状态和顺序保留
- 确认筛选重置回 `All`
- 打开浏览器存储面板，确认 `localStorage` 中存在 `todo_items`

### 5. 错误输入验证

- 输入空字符串或仅空白，确认拒绝创建并出现可见提示
- 输入正好 200 个字符，确认允许保存
- 输入 201 个字符，确认拒绝保存并出现可见提示
- 对已有条目在编辑态输入空值或超长值，确认拒绝保存且不覆盖已保存文本

### 6. 异常恢复验证

- 往 `localStorage.todo_items` 写入损坏数据后刷新，确认回退到空列表并显示恢复提示
- 临时 mock `Storage.prototype.setItem` 抛错，确认新增或编辑失败时：
  - 页面不进入部分更新状态
  - 可见错误提示出现
  - 用户草稿保留

### 7. 移动端宽度验证

- 打开浏览器 DevTools，切到 `360px`
- 重复新增、编辑、完成、删除、筛选操作
- 确认页面不出现横向滚动
- 确认输入框、筛选按钮、保存/取消、完成、删除按钮都仍然可见且可点击

完整步骤可参考 `quickstart.md`。

## Known Limitations

- 当前是单用户、本地运行版本，没有后端、云同步或账号体系。
- 不支持标签、拖拽排序、国际化、主题切换、复杂动画。
- 当前筛选状态不会持久化，刷新后会有意重置回 `All`。
- 持久化完全依赖浏览器 `localStorage`，没有数据迁移版本机制。
- `todo_items` key 缺失时，当前实现将其视为首次使用并静默返回空列表；这与 `review.md` 中提到的 spec 字面要求存在轻微口径差异。
- 自动化测试已覆盖新增失败和编辑失败，但“删除失败”和“完成状态切换失败”的独立回退用例仍未补齐。

## Next Recommended Steps

1. 在 `tests/integration/todo-persistence.test.tsx` 中补充“删除失败”和“完成状态切换失败”的集成测试。
2. 统一 `spec.md`、`data-model.md` 和 `todoStorage.ts` 对“缺失 `todo_items` key”行为的定义。
3. 如果后续要扩展产品范围，优先明确是否需要：
   - 数据迁移机制
   - 更复杂的排序能力
   - 多端同步或后端持久化
4. 在交付或发布前，将 `review.md` 和本文件作为当前 feature 的交接与审查留档。