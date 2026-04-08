# Data Model: Speic-kit_todo-lite Core Todo Flows

## Overview

首版只有一个持久化实体 `TodoItem`。筛选、编辑态和反馈态属于 UI 运行时状态，不写入 `localStorage`。

## Entities

### TodoItem

| Field | Type | Required | Validation / Rules | Notes |
|-------|------|----------|--------------------|-------|
| `id` | `string` | Yes | 必须唯一、非空 | 由客户端生成，用户不可编辑；当 `createdAt` 相同，持久化数组中的相对顺序作为稳定次级顺序 |
| `text` | `string` | Yes | 去除首尾空白后长度为 1 到 200 个字符 | 允许与其他条目重复 |
| `completed` | `boolean` | Yes | 必须是布尔值 | 默认值为 `false` |
| `createdAt` | `number` | Yes | 必须是有效时间戳或同等可排序数字 | 用于按创建时间倒序稳定排序 |

### TodoFilter

| Field | Type | Required | Validation / Rules | Notes |
|-------|------|----------|--------------------|-------|
| `value` | `'all' | 'incomplete' | 'completed'` | Yes | 必须属于枚举值 | 页面每次加载默认重置为 `'all'`，首版不持久化 |

### EditorState

| Field | Type | Required | Validation / Rules | Notes |
|-------|------|----------|--------------------|-------|
| `editingId` | `string \| null` | Yes | `null` 表示当前无编辑态 | 仅允许同时编辑一条待办 |
| `draftText` | `string` | Yes | UI 中允许临时超出有效范围，但保存前必须通过校验 | 写入失败时保留，便于重试 |

### FeedbackMessage

| Field | Type | Required | Validation / Rules | Notes |
|-------|------|----------|--------------------|-------|
| `kind` | `'validation' | 'recovery' | 'persistence' | 'info'` | Yes | 必须属于枚举值 | 决定提示样式与语义 |
| `message` | `string` | Yes | 非空 | 告知输入无效、数据恢复、隐藏提示或写入失败 |
| `source` | `'create' | 'edit' | 'load' | 'save' | 'filter'` | Yes | 必须属于枚举值 | 便于测试断言和 UI 区分 |

## Relationships

- `TodoApp` 持有一份 `TodoItem[]` 作为单一真实数据源。
- `TodoFilter` 决定当前可见列表，是从 UI 状态控制 `TodoItem[]` 的展示结果，而不是持久化实体。
- `EditorState` 与 `FeedbackMessage` 都依附于 `TodoApp`，不独立持久化。

## Validation Rules

1. 创建和编辑在保存前都要执行 `trim()`。
2. `text` 在 `trim()` 后必须满足长度 1 到 200。
3. 若任一持久化条目缺失 `id`、`text`、`completed` 或 `createdAt`，整份 `todo_items` 数据视为无效。
4. `completed` 只接受布尔值；其他 truthy/falsy 值都视为无效。
5. 排序规则固定为 `createdAt` 倒序；当多个条目的 `createdAt` 相同，保留它们在持久化数组中的相对顺序作为稳定次级规则。
6. 重复文本允许存在，不能作为校验失败条件。

## State Transitions

| Action | Preconditions | State Change on Success | State Change on Failure |
|--------|---------------|-------------------------|-------------------------|
| Create todo | 输入 `trim()` 后长度为 1 到 200 | 在列表顶部插入新的未完成 `TodoItem`；清空创建输入；必要时显示“被当前筛选隐藏”提示 | 列表保持最近一次成功保存状态；输入文本保留；显示错误提示 |
| Save edit | 目标待办存在，编辑输入 `trim()` 后长度为 1 到 200 | 更新目标条目的 `text`；退出编辑态；顺序不变 | 已保存文本保持不变；编辑态保留；显示错误提示或校验提示 |
| Cancel edit | 当前存在编辑态 | 退出编辑态；恢复到已保存内容 | 不适用 |
| Toggle completion | 目标待办存在 | 翻转 `completed`；若当前筛选不再匹配则立即从可见列表消失 | 列表回退到最近一次成功保存状态；显示错误提示 |
| Delete todo | 目标待办存在 | 删除目标条目；若删除最后一条则显示空状态 | 列表回退到最近一次成功保存状态；显示错误提示 |
| Change filter | 用户选择有效筛选值 | 重新派生可见列表；若无匹配则显示筛选空状态 | 不适用 |
| Load persisted data | 页面初始化 | 加载有效 `TodoItem[]`，保留同 `createdAt` 条目的持久化相对顺序，并将筛选设为 `'all'` | 若数据无效或读取受阻则回退到空列表并显示恢复提示 |

## Persistence Schema

### localStorage Key

- `todo_items`

### Stored JSON Shape

```json
[
  {
    "id": "1712476800000",
    "text": "Buy milk",
    "completed": false,
    "createdAt": 1712476800000
  }
]
```

### Ordering Contract

- `saveTodos()` 必须按当前 UI 展示顺序写出数组。
- `loadTodos()` 在应用 `createdAt` 倒序时，必须保留 `createdAt` 相同条目的原始数组顺序。
- 新增条目插入列表顶部；编辑文本和切换完成状态不重排现有条目。

### Recovery Behavior

- 缺失 key: 视为首次使用，返回空列表，不显示错误。
- 读取 `localStorage` 本身抛错（例如 `SecurityError`、浏览器阻止访问或读取被策略禁用）: 返回空列表，显示恢复提示，不使应用崩溃。
- 非数组或 JSON 解析失败: 返回空列表，显示恢复提示。
- 数组中存在无效条目: 整份数据丢弃，返回空列表，显示恢复提示。
- `setItem` 抛错: 当前列表不更新，显示持久化错误提示；若是创建/编辑，保留用户输入。
