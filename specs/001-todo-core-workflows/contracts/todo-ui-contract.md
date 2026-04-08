# UI Contract: Speic-kit_todo-lite Core Todo Flows

## Scope

本 contract 定义首版单页待办应用对用户暴露的界面行为。它约束页面上必须出现的控件、每个操作的输入输出，以及在本地存储异常时用户可见的反馈。

## Entry Surface

- Single page entry at `/`
- No additional routes, dialogs, or background sync surfaces in v1

## Required UI Areas

| Surface | Required Elements | Notes |
|---------|-------------------|-------|
| Todo composer | 创建输入框、提交按钮、创建失败/隐藏提示区域 | 输入支持 trim 校验，文本上限 200 |
| Filter controls | “全部”、“未完成”、“已完成”三个筛选入口 | 页面刷新后默认回到“全部” |
| Todo list | 按创建时间倒序排列的条目列表 | 无匹配时显示筛选空状态 |
| Todo item row | 完成切换入口、编辑入口、删除入口 | 删除即时生效，无确认/撤销 |
| Inline editor | 编辑输入框、保存按钮、取消按钮 | 同时只允许一条处于编辑态 |
| Feedback area | 输入校验、恢复提示、持久化失败提示 | 提示必须是用户可见文本，而非仅控制台日志 |

## Behavior Contract

| Action | Preconditions | Success Contract | Failure / Recovery Contract |
|--------|---------------|------------------|-----------------------------|
| Create todo | 输入 `trim()` 后长度为 1 到 200 | 创建一条默认未完成待办，插入列表顶部 | 空输入或超长输入时拒绝保存并提示；写入失败时列表保持原样，输入保留 |
| Edit todo | 目标待办存在，编辑态已开启 | 更新原条目文本，顺序不变，退出编辑态 | 空输入或超长输入时拒绝保存并提示；取消编辑时恢复原文本；写入失败时保留编辑输入 |
| Toggle complete | 目标待办存在 | 立即更新完成状态，并按当前筛选刷新可见列表 | 写入失败时回退到最近一次成功保存状态并提示 |
| Delete todo | 目标待办存在 | 条目立即从列表移除；若最后一条被删除则显示空状态 | 写入失败时回退到最近一次成功保存状态并提示 |
| Change filter | 用户点击有效筛选控件 | 只显示符合筛选条件的条目 | 若无匹配，显示与筛选上下文一致的空状态 |
| Refresh page | 列表已有已保存待办 | 恢复文本、完成状态和顺序；筛选重置为“全部” | 若持久化数据损坏，回退到空列表并显示恢复提示 |

## Persistence Contract

- UI 只通过 `todoStorage` 模块读取和写入 `localStorage`
- Persisted key: `todo_items`
- Persisted fields: `id`, `text`, `completed`, `createdAt`
- Not persisted in v1: current filter, theme, locale, animations, any user profile data

## Accessibility and Layout Expectations

- 在 360px 宽度下，核心操作控件必须无需横向滚动即可触达。
- 完成态、错误提示和恢复提示必须通过可见文本表达，不能仅依赖颜色变化。
- 保存和取消按钮在编辑态中需要同时可见，避免用户被困在编辑状态。
