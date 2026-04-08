# Quickstart: Speic-kit_todo-lite Core Todo Flows

## Prerequisites

- Node.js 20 LTS or newer
- npm 10 or newer

## Setup

```bash
npm install
npm run dev
```

Open the Vite dev server URL shown in the terminal.

## Automated Checks

```bash
npm run lint
npm run test -- --run
npm run build
```

`npm run test -- --run` uses the existing `test` script in one-shot mode. `npm run dev` remains the command for browser-based checks, and `npm run preview` is optional after a successful production build.

Expected automated coverage baseline:

- `tests/integration/todo-app.test.tsx`: 新增、编辑、取消编辑、删除、完成状态切换、初始空状态、200/201 字符边界
- `tests/integration/todo-filters.test.tsx`: 全部/未完成/已完成筛选、筛选空状态、已完成筛选下新建条目被隐藏提示
- `tests/integration/todo-persistence.test.tsx`: 损坏数据恢复、刷新后数据恢复、刷新后筛选重置为“全部”、写入失败回退、失败后草稿保留
- `tests/unit/todoStorage.test.ts`: 有效加载、损坏数据回退、读取受阻回退、写入失败、同时间戳条目顺序保持
- `tests/unit/todoValidation.test.ts`: trim 规则、空输入、超长输入、重复文本允许

Blocked-storage 读取回退以自动化单元测试为主进行验证，因为浏览器级存储阻止策略在不同浏览器中的手工复现方式不稳定。

## Latest Verification Snapshot

- 2026-04-08: `npm run lint` passed.
- 2026-04-08: `npm run test -- --run` passed with 5 files and 23 tests passing.
- 2026-04-08: `npm run build` passed.
- 2026-04-08: browser spot-check confirmed the initial page renders the expected title, intro copy, composer, filters, and empty state at the Vite dev server URL.
- 2026-04-08: manual verification sections 1 through 7 were completed, including CRUD, validation, filter, refresh persistence, corrupted localStorage recovery, write-failure recovery, and 360px mobile layout checks.
- The interaction walkthroughs below remain the repeatable manual checklist for a full human browser pass when interactive browser control is available.

## Manual Verification

### 1. Basic CRUD flow

1. 打开应用，确认初始为空状态并有创建第一条待办的提示。
2. 新增两条待办，确认新条目都插入列表顶部，默认状态为未完成。
3. 点击行内 `Edit` 进入编辑态，修改其中一条并通过 `Save changes` 保存，确认文本更新、顺序不变。
4. 再次进入编辑后点击 `Cancel edit`，确认原文本保持不变。
5. 点击 `Complete` 或 `Reopen` 切换完成状态，确认状态文案和视觉表现立即更新。
6. 删除另一条，确认条目立即消失。

### 2. Validation boundaries

1. 提交空字符串或仅空白字符，确认保存被拒绝并出现可见提示。
2. 提交 200 个字符的文本，确认可以保存。
3. 提交 201 个字符的文本，确认保存被拒绝并出现可见提示。

### 3. Filter behavior

1. 准备至少一条已完成和一条未完成待办。
2. 切换到“未完成”，确认只显示未完成条目。
3. 在“未完成”筛选下把一条条目标记为已完成，确认该条目立即从列表消失。
4. 切换到“已完成”，新增一条待办，确认当前筛选保持不变，新条目不显示，同时有提示 `Todo added, but it is hidden by the current filter.`。
5. 切回“全部”，确认新条目可见。

### 4. Refresh persistence

1. 保持列表中有多条不同状态的待办。
2. 在非“全部”筛选下刷新页面。
3. 确认待办文本、完成状态和顺序保持不变。
4. 确认页面刷新后筛选重置为“全部”。
5. 如刷新前刚编辑或切换完成状态过，确认刷新后仍显示最后一次成功保存的结果。

### 5. Corrupted localStorage recovery

1. 打开浏览器 DevTools Console。
2. 执行下面的命令写入损坏数据：

```js
localStorage.setItem('todo_items', '{"broken": true}')
```

3. 刷新页面。
4. 确认应用回退到空列表和“全部”筛选，并出现本地数据恢复提示。

### 6. localStorage write failure recovery

1. 在 DevTools Console 中临时覆盖 `setItem`：

```js
window.__originalSetItem = Storage.prototype.setItem
Storage.prototype.setItem = function () {
  throw new DOMException('Quota exceeded', 'QuotaExceededError')
}
```

2. 尝试新增一条待办，确认列表没有进入部分更新状态，并出现可见错误提示。
3. 确认新增输入框中的文本仍保留，可直接重试。
4. 再对一条现有待办进入编辑态并保存，确认编辑输入仍保留，且已保存文本没有被部分覆盖。
5. 恢复浏览器原始行为：

```js
Storage.prototype.setItem = window.__originalSetItem
delete window.__originalSetItem
```

### 7. Mobile layout

1. 打开浏览器 DevTools，切换到 360px 宽度。
2. 重复新增、编辑、完成、删除和筛选操作。
3. 确认不需要横向滚动即可触达输入框、筛选按钮、保存/取消按钮、完成按钮和删除按钮。
4. 确认这些主要控件在触屏视图下仍有足够点击区域，没有因为换行而挤出容器。
