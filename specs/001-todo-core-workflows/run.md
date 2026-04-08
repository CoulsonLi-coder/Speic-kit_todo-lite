1. 启动步骤

在项目根目录打开终端。
执行 npm install。
执行 npm run dev -- --host 127.0.0.1 --port 4173。
在浏览器打开 http://127.0.0.1:4173/。
确认页面首屏正常显示：标题 Speic-kit_todo-lite、输入框 Todo text、Add todo 按钮、All / Incomplete / Completed 三个筛选按钮，以及空状态 No tasks yet.。

2. 指导文档
# VS Code + Copilot + Spec-Kit 中文实战模板

1. 这份文档面向 Windows + VS Code + GitHub Copilot 的初学者，假设你还没有 Git 仓库、也还没执行过 `specify init`，目标是从 0 开始走通一套完整的 Spec-Kit 实战流程。
2. 文档的核心观点是：不要一上来就让 AI 写代码，而是先按 `constitution -> specify -> clarify -> plan -> tasks -> analyze -> implement` 的顺序推进，把需求、方案、任务和实现分开。
3. 在 VS Code 里可以把 Copilot 聊天模式分工为：Ask 负责解释、审查和 review，Plan 负责生成原则、规格、计划和任务，Agent 负责真正改文件、实现功能和修复问题。
4. 真正开始前需要先准备 Git、Python 3.11+、uv、VS Code 和 Copilot，然后通过 `uv tool install specify-cli`、`specify init`、`specify check` 完成 Spec-Kit 初始化和环境检查。
5. 一套稳妥的实践节奏是：先写项目原则，再写 spec，再补齐 clarify，再生成技术方案和 tasks，之后先做 analyze 检查一致性，最后才进入 implement。
6. 实施阶段最重要的原则是分批落地，不要一次把所有任务都交给 Agent；应先完成基础骨架和核心功能，再继续补编辑、删除、筛选、适配和验证，这样更容易 review 和纠偏。
7. 文档特别强调 review 和交接：spec 生成后要做 Spec Review，plan 生成后要做 Plan Review，代码完成后要做 Code Review，并建议额外保留 `review.md` 和 `handoff.md`。
8. 如果你只想先跑通一次最短流程，可以记住这一条主线：初始化项目，依次执行 constitution、specify、clarify、plan、tasks、analyze、implement，然后补做 review 和 handoff；常见失败点通常来自 spec 太空、plan 太重、tasks 太粗或 implement 一次做太多。

这份文档面向下面这种起点：

1. 你在 Windows 上使用 VS Code。
2. 你已经有 GitHub Copilot。
3. 你准备使用 Spec-Kit。
4. 当前还没有 Git 仓库。
5. 当前还没有执行过 specify init。

目标不是只讲概念，而是给你一套可以直接照着做的流程，从 0 开始完成一次真实的 Spec-Driven Development。

本示例采用一个简单但完整的项目作为演示：

项目名：Speic-kit_todo-lite
项目目标：做一个本地运行的个人待办 Web 应用
技术栈：Vite + React + TypeScript + localStorage

你可以先按这个示例走通一次，再把里面的提示词替换成你自己的项目需求。


## 1. 先理解 Spec-Kit 在做什么

Spec-Kit 不是“让 AI 直接写代码”的快捷键，而是一套先定规格、再做计划、再拆任务、最后实施的流程工具。

它的核心顺序通常是：

1. constitution：先定义项目原则
2. specify：定义需求规格，重点是 what 和 why
3. clarify：澄清模糊点，减少返工
4. plan：明确技术方案和实现思路
5. tasks：拆成可执行任务
6. analyze：检查规格、计划、任务之间是否一致
7. implement：按任务实施

如果你在 VS Code 里结合 Copilot 使用，可以把三个聊天模式这样分工：

1. Ask：解释、质疑、审查、总结
2. Plan：做规格、计划、任务拆分
3. Agent：改文件、实现功能、修 bug、补测试

最实用的建议是：

1. constitution / specify / clarify / plan / tasks / analyze 优先用 Plan
2. review 和风险分析优先用 Ask
3. implement、fix、补测试优先用 Agent


## 2. 你最终会得到哪些产物

走完整套流程后，项目里通常会出现这些内容：

1. Git 仓库
2. .specify 目录
3. specs/001-xxx/spec.md
4. specs/001-xxx/plan.md
5. specs/001-xxx/tasks.md
6. 可能还有 research.md、quickstart.md、data-model.md、contracts/

建议你再额外保留两份人工记录：

1. specs/001-xxx/review.md
2. specs/001-xxx/handoff.md

原因很简单：Spec-Kit 核心流程默认没有强制生成 review.md 和 handoff.md，但团队交接和回溯时，这两份记录非常有价值。


## 3. Windows 环境准备

### 3.1 必要工具

建议先确认你已经安装：

1. Git
2. Python 3.11+
3. uv
4. VS Code
5. GitHub Copilot

如果 PowerShell 里需要检查版本，可以执行：

```powershell
git --version
python --version
uv --version
code --version
```

如果还没有 uv，可以使用官方 PowerShell 安装方式：

```powershell
irm https://astral.sh/uv/install.ps1 | iex
```

如果 PowerShell 脚本执行被拦截，可以先执行：

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

说明：

1. 这一步通常只做一次。
2. 之后关闭并重新打开 PowerShell，再检查 uv 是否可用。


### 3.2 VS Code 和 Copilot 检查

你需要确认两件事：

1. VS Code 已登录 GitHub 账号
2. Copilot Chat 可以正常打开

最简单的判断方法：

1. 打开 VS Code
2. 打开聊天面板
3. 随便输入一句话，确认 Copilot 能正常回复


## 4. 从 0 开始创建项目

以下示例假设你要在 D 盘或桌面创建一个新的演示项目目录。PowerShell 命令如下：

```powershell
mkdir todo-lite
cd todo-lite
```

现在目录还是空的，也没有 Git 仓库。接下来不用先手动 git init，直接让 Spec-Kit 初始化即可。

执行：

```powershell
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
specify init . --ai copilot --script ps
specify check
```

说明：

1. `uv tool install` 安装 Specify CLI。
2. `specify init . --ai copilot --script ps` 会在当前目录初始化 Spec-Kit，并按 VS Code + Copilot + PowerShell 场景生成相关内容。
3. `specify check` 用来检查 Git 和 AI 工具环境。

如果当前目录不是空目录，改用：

```powershell
specify init . --force --ai copilot --script ps
```

如果它提示 AI 工具检查失败，但你只是想先把模板装进去，可以临时这样用：

```powershell
specify init . --ai copilot --script ps --ignore-agent-tools
```

执行成功后，项目里通常会多出这些内容：

```text
.specify/
specs/
```

注意：

1. 如果目录原来没有 Git 仓库，Spec-Kit 通常会帮你初始化。
2. 这时你就可以用 VS Code 打开这个目录了。


## 5. 在 VS Code 里验证 Spec-Kit 命令是否可用

用 VS Code 打开刚才的目录后：

1. 打开 Copilot Chat
2. 在输入框输入 `/`
3. 看是否出现 `/speckit.constitution`、`/speckit.specify`、`/speckit.plan`、`/speckit.tasks`、`/speckit.implement`

如果没出现：

1. 先关闭再重新打开 VS Code
2. 在项目目录里执行 `specify update`
3. 再次打开聊天面板试一次

如果仍然没有显示，也可以手动完整输入命令名称试试。


## 6. 整套流程总览

建议你以后每次都按这个节奏做：

1. 先立原则
2. 再写 spec
3. 再澄清问题
4. 再写 plan
5. 再拆 tasks
6. 再 analyze
7. 再 implement
8. 最后做 review、handoff 和提交

不要一上来就让 Agent 写代码。那样很容易把需求、方案、边界条件都混在聊天记录里，后续回溯会非常痛苦。


## 7. 第一步：建立项目原则 `/speckit.constitution`

### 7.1 这一步为什么重要

constitution 相当于项目的“最高规则”。

它会影响后面所有步骤，例如：

1. 是否优先最小改动
2. 是否要求先写测试
3. 是否允许引入新依赖
4. 是否强调性能和可维护性
5. 是否要求文档同步更新

如果这一步写得很弱，后面 plan 和 implement 很容易过度设计。


### 7.2 通用提问模板

建议在 Plan 模式里提问：

```text
/speckit.constitution 请为这个项目建立开发原则。要求覆盖以下内容：
1. 优先最小复杂度，不为未来假想需求过度设计
2. 功能变更必须有明确的验收标准
3. 如果涉及状态管理，优先简单方案
4. 代码必须可读、可维护，命名清晰
5. 重要逻辑需要可验证，至少保留手工验证步骤
6. 涉及 UI 交互时，必须考虑空状态、加载态和错误态
7. 任何新依赖都要说明必要性
8. 需求、计划、任务、实现之间必须保持一致
```


### 7.3 Speic-kit_todo-lite 示例提问

```text
/speckit.constitution 为 Speic-kit_todo-lite 项目建立开发原则。这个项目是一个本地运行的个人待办 Web 应用，面向单用户，不涉及后端。请把原则重点放在：最小复杂度、可读性、少依赖、交互清晰、localStorage 数据安全、空状态与错误态、避免过度抽象、任何功能必须有可验证的验收标准。还要补充一条规则：如果某个功能没有明确业务价值，不要为了“未来可能用到”而提前实现。
```


### 7.4 你要检查什么

constitution 生成后，不要急着进入下一步。你应该检查：

1. 是否真的限制了复杂度
2. 是否明确了质量标准
3. 是否有“不要过度设计”的约束
4. 是否包含验证要求
5. 是否符合你的项目类型

如果不满意，继续追问：

```text
请把这些原则改得更可执行，不要写抽象口号。每条原则都要体现为可检查、可判断的工程约束。
```


## 8. 第二步：写需求规格 `/speckit.specify`

### 8.1 这一步怎么写才对

specify 阶段只说：

1. 做什么
2. 为什么做
3. 用户怎么用
4. 验收标准是什么
5. 不做什么

不要在这一步提前决定：

1. 用什么框架
2. 用什么状态管理
3. 目录怎么分
4. 代码怎么组织

这些应该留到 plan 阶段。


### 8.2 通用 spec 提问模板

建议在 Plan 模式里提问：

```text
/speckit.specify 我想做一个[项目或功能名称]。目标用户是[用户类型]。要解决的问题是[问题描述]。核心能力包括：
1. [能力 1]
2. [能力 2]
3. [能力 3]

验收标准包括：
1. [验收标准 1]
2. [验收标准 2]
3. [验收标准 3]

明确不做的内容包括：
1. [非目标 1]
2. [非目标 2]

请重点写清楚用户故事、功能需求、边界条件和验收场景，不要过早进入技术实现。
```


### 8.3 Speic-kit_todo-lite 示例提问

```text
/speckit.specify 我要做一个名为 Speic-kit_todo-lite 的本地待办 Web 应用，面向单用户，主要解决“任务记录分散、难以快速整理”的问题。第一版需要支持：
1. 新增待办
2. 编辑待办
3. 删除待办
4. 标记完成和未完成
5. 按全部、未完成、已完成筛选
6. 页面刷新后数据仍然保留

验收标准：
1. 用户可以在一个页面内完成新增、编辑、完成、删除操作
2. 页面刷新后任务列表仍然存在
3. 空列表时有明确空状态提示
4. 输入为空时不能创建任务，并给出可见提示
5. 移动端宽度下也能正常使用

明确不做：
1. 多用户
2. 云同步
3. 登录注册
4. 标签系统
5. 拖拽排序

请重点生成清晰的用户故事、功能需求、验收场景和 Review Checklist，不要写具体技术选型。
```


### 8.4 spec 生成后你要做什么

通常会出现一个类似这样的目录：

```text
specs/001-Speic-kit_todo-lite/
	spec.md
```

这个阶段要立刻做一次 spec review。建议在 Ask 模式里这样提问：

```text
请审阅刚生成的 spec.md，只从产品完整性和测试可验证性出发，列出所有模糊、冲突、缺失或难以验收的点。按“阻塞问题”和“非阻塞问题”分类输出，并给出建议澄清问题。暂时不要改代码。
```

如果你希望它顺手直接优化 spec，可以再补一句：

```text
在列出问题后，请直接修改 spec，使它更具体、更可验收，并保留原始目标不变。
```


## 9. 第三步：澄清需求 `/speckit.clarify`

### 9.1 为什么不要跳过这一步

最常见的问题不是 AI 不会写代码，而是需求从一开始就不完整。

clarify 的作用是把隐含条件挖出来，例如：

1. 待办内容最大长度是多少
2. 删除是不是二次确认
3. 编辑时按回车是保存还是换行
4. 刷新后保留数据是 localStorage 还是其他方式
5. 移动端最小支持到什么宽度


### 9.2 操作方式

在 Plan 模式里直接输入：

```text
/speckit.clarify
```

然后按它提出的问题逐条回答。不要偷懒写“你自己决定”。你回答得越清楚，后面的返工越少。


### 9.3 Speic-kit_todo-lite 示例澄清答案

假设它问到这些问题，你可以这样回答：

1. 待办内容最大长度 120 个字符。
2. 删除操作需要二次确认。
3. 编辑时按 Enter 保存，按 Esc 取消。
4. 数据只保存在浏览器 localStorage，不做跨设备同步。
5. 最小支持宽度 360px。
6. 已完成任务默认保留显示，不自动隐藏。
7. 不需要优先级和截止日期。

clarify 之后，建议马上再做一次 checklist 检查：

```text
请重新检查 spec 里的 Review Checklist，把已经满足的项勾选出来，未满足的保持未勾选，并说明还缺哪些地方。
```


## 10. 第四步：生成技术方案 `/speckit.plan`

### 10.1 这一步应该提供什么信息

plan 阶段才开始说技术细节。你应该明确：

1. 技术栈
2. 运行方式
3. 状态管理方式
4. 数据存储方式
5. 测试策略
6. 是否需要响应式布局


### 10.2 通用 plan 提问模板

建议在 Plan 模式里提问：

```text
/speckit.plan 请基于当前 spec 生成技术实现方案。技术约束如下：
1. 前端使用[技术栈]
2. 数据存储使用[方式]
3. 状态管理优先[简单方案]
4. 样式采用[方案]
5. 需要覆盖[测试范围]
6. 需要兼顾[性能 / 可维护性 / 响应式 / 无障碍]要求

请避免过度设计，优先满足当前 spec，不要引入与第一版目标无关的复杂结构。
```


### 10.3 Speic-kit_todo-lite 示例提问

```text
/speckit.plan 请基于当前 Speic-kit_todo-lite spec 生成技术方案。要求如下：
1. 使用 Vite + React + TypeScript
2. 使用 localStorage 做本地持久化
3. 状态管理优先使用 React 内置能力，不引入 Redux、MobX 等额外状态库
4. 样式优先简单 CSS，不引入重量级 UI 框架
5. 需要支持桌面端和移动端布局
6. 需要包含基础测试策略，至少覆盖新增、编辑、删除、完成状态切换和 localStorage 持久化
7. 第一版不做国际化、不做主题切换、不做复杂动画

请输出务实、可落地的 plan，不要为了未来扩展性添加当前不需要的抽象层。
```


### 10.4 计划产物通常包括什么

这一步之后，常见会生成：

1. plan.md
2. research.md
3. quickstart.md
4. data-model.md
5. contracts/（如果方案里涉及接口）

对 Speic-kit_todo-lite 这种纯前端本地应用，contracts 可能没有，这很正常。


### 10.5 plan 生成后必须做一次方案审查

建议在 Ask 模式里审查：

```text
请审阅 plan.md、research.md、quickstart.md 以及其他实现说明文件，检查以下问题：
1. 有没有与 constitution 冲突的设计
2. 有没有超出 spec 范围的过度设计
3. 有没有缺失的关键实现步骤
4. 有没有难以验证的地方
5. 有没有隐含风险但没有在 plan 中说明

请先列出 findings，按阻塞和非阻塞分类，再给出修改建议。
```

如果发现过度设计，可以追问：

```text
请把 plan 收缩到第一版真正需要的最小实现，不要保留“以后可能会用到”的抽象。
```


## 11. 第五步：生成任务拆分 `/speckit.tasks`

### 11.1 这一步的目标

tasks 不是简单列 TODO，而是把 plan 变成可执行顺序。

好的 tasks 应该具备：

1. 顺序清晰
2. 每项任务足够具体
3. 能看出依赖关系
4. 包含测试和验证任务
5. 最好带文件路径或实现范围


### 11.2 直接执行

在 Plan 模式里输入：

```text
/speckit.tasks
```


### 11.3 生成后你要检查什么

重点检查：

1. 是否把新增、编辑、删除、筛选、持久化拆清楚了
2. 是否有测试任务
3. 是否先做数据模型和状态，再做界面交互
4. 是否任务颗粒度过大

如果任务太粗，可以继续要求细化：

```text
请把 tasks.md 进一步细化到“一个任务对应一个明显的实现动作”，尤其是把表单校验、持久化、筛选和响应式适配拆开。不要只写大而空的任务标题。
```


## 12. 第六步：一致性检查 `/speckit.analyze`

### 12.1 这一步为什么值钱

很多人会跳过 analyze，然后直接 implement。结果是：

1. spec 写了一堆要求，tasks 没覆盖
2. plan 里提到测试，但 tasks 里没有测试项
3. 实现做了额外功能，但 spec 根本没写

analyze 的作用，就是在“写代码之前”先把这些断层找出来。


### 12.2 操作方式

在 Plan 模式里执行：

```text
/speckit.analyze
```

然后继续追问：

```text
如果 analyze 发现 spec、plan、tasks 之间有缺口，请直接补齐相关文档，并说明你修复了哪些不一致点。
```


## 13. 第七步：开始实现 `/speckit.implement`

### 13.1 什么时候才进入 implement

你至少要满足这几个条件：

1. constitution 稳定
2. spec 基本无大缺口
3. clarify 已完成
4. plan 已审过
5. tasks 已细化
6. analyze 已跑过

满足这些后，再切到 Agent 模式做实施。


### 13.2 基础执行方式

```text
/speckit.implement
```


### 13.3 更稳妥的执行方式

第一次使用时，不建议一口气把所有任务都压给 Agent。更稳妥的是加限制条件：

```text
/speckit.implement 请按 tasks.md 的顺序实施，但先只完成基础骨架、待办列表渲染、localStorage 持久化和新增功能。完成后停止，并汇报改了哪些文件、跑了哪些验证、还剩哪些任务。
```

等第一轮稳定后，再继续：

```text
/speckit.implement 继续完成编辑、删除、完成状态切换和筛选功能。完成后执行测试或手工验证，并汇报剩余问题。
```

这样做的好处是：

1. 降低一次性大改失控风险
2. 更容易 review
3. 更容易在中途纠偏


### 13.4 implement 结束后该追问什么

不要只看“完成了”。继续问：

```text
请基于当前改动，汇报以下内容：
1. 完成了哪些任务
2. 哪些任务还没完成
3. 改动了哪些关键文件
4. 运行了哪些测试或手工验证
5. 当前还存在什么风险或已知限制
```


## 14. 实施后的运行验证

即使 Agent 说完成，也不要默认没问题。你还需要让它做一次显式验证。

建议用 Ask 或 Agent 提问：

```text
请基于 quickstart.md 和当前实现，列出 Speic-kit_todo-lite 的最小运行验证清单。要求包括：启动步骤、关键交互验证步骤、localStorage 持久化验证、移动端宽度验证和错误输入验证。
```

如果项目已经可运行，再继续：

```text
请根据 spec.md 的验收标准，为当前实现生成一份逐条验收表，标出“已满足 / 部分满足 / 未满足”，并给出依据。
```


## 15. 怎么做 review

review 建议分三层，不要只做最后的代码 review。

### 15.1 Spec Review

时机：spec 刚生成、clarify 之后

提问模板：

```text
请以产品经理和 QA 的视角审阅 spec.md。优先找这些问题：
1. 模糊描述
2. 不可验证的验收标准
3. 缺失边界条件
4. 用户流程断裂
5. 非目标不清晰

请先列 findings，再直接改进 spec。
```


### 15.2 Plan Review

时机：plan 生成后，tasks 之前或之后都可以再做一次

提问模板：

```text
请以资深工程师视角审阅当前 plan。优先关注：
1. 是否过度设计
2. 是否遗漏关键实现步骤
3. 是否与 constitution 冲突
4. 是否引入不必要依赖
5. 是否缺少验证方案

按阻塞和非阻塞输出 findings，并指出应改哪份文档。
```


### 15.3 Code Review

时机：implement 完成后

建议在 Ask 模式里做，这样更偏分析，不容易直接乱改文件。

提问模板：

```text
请基于 spec.md、plan.md、tasks.md 和当前代码改动做一次代码审查。优先关注：
1. 真实 bug
2. 行为回归
3. 边界条件遗漏
4. 与 spec 不一致的实现
5. 缺失测试
6. 不必要的复杂度

请先给 findings，按严重级别排序；再给简短总结。不要先写赞美性描述。
```


### 15.4 建议把 Review 结果落盘

建议在 `specs/001-Speic-kit_todo-lite/review.md` 里保留 review 记录。

可以先新建文件，再让 Copilot 填写：

```text
请根据刚才的审查结果，生成一份 review.md，结构包括：
1. 审查范围
2. 主要 findings
3. 阻塞问题
4. 非阻塞问题
5. 是否允许进入交付
6. 后续建议
```

建议 review.md 模板如下：

```text
# Review Record

## Scope

## Blocking Findings

## Non-blocking Findings

## Spec Alignment

## Test Coverage Gaps

## Decision

## Follow-up Actions
```


## 16. 怎么做交接和回溯

Spec-Kit 已经帮你保留了 spec、plan、tasks，但交接时通常还需要一份人类更容易看的总结。

建议增加 `handoff.md`。

可以这样提问：

```text
请根据 spec.md、plan.md、tasks.md、review.md 和当前代码实现，生成一份 handoff.md，面向接手这个项目的开发者。内容包括：
1. 这次要解决什么问题
2. 最终做了什么
3. 关键设计决策
4. 改动的核心文件和作用
5. 如何运行
6. 如何验证
7. 已知限制
8. 后续建议
```

建议 handoff.md 模板如下：

```text
# Handoff Record

## Feature Summary

## Why This Exists

## Key Design Decisions

## Main Files Changed

## How To Run

## How To Validate

## Known Limitations

## Next Recommended Steps
```

以后别人接手时，优先看这几个文件就够了：

1. constitution.md
2. spec.md
3. plan.md
4. tasks.md
5. review.md
6. handoff.md


## 17. Git 提交建议

既然你现在是从无仓库开始，初始化完成后建议把提交节奏也规范起来。

一种比较稳的节奏是：

1. 初始化完成后提交一次
2. constitution/spec/plan 确认后提交一次
3. tasks 细化后提交一次
4. 每轮 implement 完成后提交一次
5. review 修复完成后提交一次

示例提交信息：

```text
chore: initialize spec-kit project
docs: finalize constitution and feature spec for Speic-kit_todo-lite
docs: add implementation plan and task breakdown for Speic-kit_todo-lite
feat: implement Speic-kit_todo-lite core task creation and persistence
feat: complete editing, filtering and completion workflows
docs: add review and handoff records for Speic-kit_todo-lite
```


## 18. 一套可以直接复制的完整示例对话

下面是一套从 0 开始几乎可以照抄的操作顺序。

### 18.1 终端初始化

```powershell
mkdir todo-lite
cd todo-lite
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
specify init . --ai copilot --script ps
specify check
code .
```


### 18.2 Copilot Chat 中的提问顺序

第 1 轮，建立原则，建议 Plan 模式：

```text
/speckit.constitution 为 Speic-kit_todo-lite 项目建立开发原则。项目是一个单用户、本地运行的待办 Web 应用。请把原则重点放在：最小复杂度、少依赖、清晰命名、localStorage 持久化安全、移动端可用、空状态与错误态、不要过度设计、实现必须可验证。
```

第 2 轮，生成 spec，建议 Plan 模式：

```text
/speckit.specify 我要做一个名为 Speic-kit_todo-lite 的本地待办 Web 应用，面向单用户，支持新增、编辑、删除、完成状态切换、按状态筛选和页面刷新后保留数据。空列表时要有空状态提示，输入为空时不能创建任务并给出提示。第一版不做登录注册、多用户、云同步、标签和拖拽排序。请把 spec 写得具体、可验收。
```

第 3 轮，做 spec review，建议 Ask 模式：

```text
请只审查当前 spec.md，找出模糊、冲突、难以验收和边界条件缺失的问题，按阻塞和非阻塞输出。然后把 spec 改得更清晰。
```

第 4 轮，澄清，建议 Plan 模式：

```text
/speckit.clarify
```

第 5 轮，回答澄清问题，建议直接明确答复：

```text
补充约束：
1. 待办内容最大 120 字符
2. 删除前需要二次确认
3. 编辑时 Enter 保存，Esc 取消
4. 最小支持宽度 360px
5. 数据只保存在 localStorage
6. 不需要优先级和截止日期
```

第 6 轮，生成技术方案，建议 Plan 模式：

```text
/speckit.plan 请基于当前 spec 生成 Speic-kit_todo-lite 的技术方案。使用 Vite + React + TypeScript，localStorage 做持久化，状态管理优先使用 React 内置能力，样式优先简单 CSS，不引入重量级 UI 库。需要考虑桌面端和移动端布局，并提供基础测试策略。不要为未来扩展过度设计。
```

第 7 轮，审查 plan，建议 Ask 模式：

```text
请审查当前 plan 和配套文档，判断是否存在过度设计、实现缺口、验证不足、与 constitution 冲突的问题。先列 findings，再指出应该怎么修。
```

第 8 轮，生成任务拆分，建议 Plan 模式：

```text
/speckit.tasks
```

第 9 轮，细化任务，建议 Plan 模式：

```text
请把 tasks.md 细化，尤其把表单校验、列表渲染、持久化、筛选、编辑和移动端适配拆成独立可执行任务，并补充测试与验证任务。
```

第 10 轮，一致性检查，建议 Plan 模式：

```text
/speckit.analyze
```

第 11 轮，开始第一段实现，建议 Agent 模式：

```text
/speckit.implement 请先完成基础骨架、任务列表渲染、新增任务、localStorage 持久化和基础输入校验。完成后停止，并汇报已完成任务、改动文件、运行验证和剩余任务。
```

第 12 轮，继续第二段实现，建议 Agent 模式：

```text
/speckit.implement 继续完成编辑、删除、完成状态切换、筛选和移动端适配。完成后执行测试或手工验证，并汇报结果。
```

第 13 轮，代码 review，建议 Ask 模式：

```text
请基于 spec.md、plan.md、tasks.md 和当前改动做一次代码审查。优先列出 bug、行为偏差、边界问题、缺失测试和不必要复杂度。先给 findings，再给简短总结。
```

第 14 轮，生成交接记录，建议 Ask 模式：

```text
请为这个功能生成 handoff.md，包含目标、实现内容、关键设计、主要改动文件、运行方式、验证方式、已知限制和下一步建议。
```


## 19. 怎么判断你的 spec 写得好不好

一个好的 spec 至少满足：

1. 用户是谁
2. 用户要完成什么事
3. 成功结果是什么
4. 失败或异常怎么处理
5. 明确不做什么
6. 可以根据它写出验收步骤

如果你写出来的 spec 只有“做一个待办应用，界面好看一点”，那几乎等于没写。


## 20. 怎么判断你的 review 做得好不好

一个有价值的 review 不是“代码还不错”，而是能指出这些东西：

1. 真实 bug
2. 违反 spec 的地方
3. 边界条件遗漏
4. 交互漏洞
5. 缺失测试
6. 明显过度设计

如果 review 只是在夸代码风格，价值很低。


## 21. 常见故障排查

### 问题 1：`specify` 命令找不到

处理方式：

1. 关闭并重新打开 PowerShell
2. 执行 `uv tool list` 看是否已安装
3. 如果没装上，重新执行安装命令


### 问题 2：VS Code 里看不到 `/speckit.*`

处理方式：

1. 确认当前打开的是执行过 `specify init` 的项目目录
2. 执行 `specify update`
3. 重启 VS Code
4. 手动输入完整命令名试一次


### 问题 3：PowerShell 执行脚本被拦截

处理方式：

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```


### 问题 4：Agent 一上来就过度设计

处理方式：

1. 回到 constitution，补强“不要为未来需求设计”的原则
2. 在 plan 阶段明确“第一版最小可行实现”
3. 在 implement 阶段分批实施，不要一次做完所有任务


### 问题 5：tasks 太粗，implement 很乱

处理方式：

继续追问：

```text
请把 tasks.md 细化到“单个任务可以在一次小改动中完成并验证”的粒度，并标出依赖关系。
```


## 22. 一份最短可执行清单

如果你只想先走通一遍，记住下面这份最短版就够了：

1. 终端里执行 `specify init . --ai copilot --script ps`
2. 在 Copilot Chat 里执行 `/speckit.constitution`
3. 执行 `/speckit.specify`
4. 执行 `/speckit.clarify`
5. 执行 `/speckit.plan`
6. 执行 `/speckit.tasks`
7. 执行 `/speckit.analyze`
8. 在 Agent 模式执行 `/speckit.implement`
9. 在 Ask 模式做 review
10. 生成 handoff.md 作为交接记录


## 23. 最后的实战建议

第一次用 Spec-Kit，最容易犯的三个错是：

1. spec 写得太空
2. plan 写得太重
3. implement 一次做太多

更稳的做法是：

1. 先把 spec 写具体
2. 先用 Ask 审 spec 和 plan
3. 再让 Agent 分阶段实施
4. 每一轮都保留 review 和 handoff 记录

只要你坚持“先 spec，后 plan，再 tasks，再 implement”，而不是一上来直接让 AI 写代码，Spec-Kit 的价值就会非常明显。
