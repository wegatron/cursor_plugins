# pstack 自用分支与 T3 Code 编排修改方案

状态：待用户确认实施。当前版本已根据本轮全文审查修订，修订结果尚未再次独立复审；早期 PASS 不代表当前版本通过。pstack 技能、配置和安装配方尚未修改；K 中 coding-style 的注释标准已按用户单独授权调整。

仓库：`F:/zsw/cursor_plugins`，origin 为 `git@github.com:wegatron/cursor_plugins.git`，基线为 `b7b93c36be9bcc36a74db438e0fd385d660bc559`。试点依据为 `F:/zsw/zsw-llvm-wiki/queries/coding-agent-pilot.md`。保留 pstack 已有的任务分类、playbook、按任务分工与自主推进能力；本次改变的是开工确认条件、任务材料保存位置、模型配置格式和 T3 工具调用方式，以及下表明确列出的审查、安装行为。

## 1. 改动摘要与确认范围

修改原则：尽可能沿用 pstack 原有分工、角色职责、任务方法、证据标准及重试/失败处理。环境适配只处理模型配置、工具调用、路径、打包与安装差异；在原流程中加入用户确认、反馈调整和项目材料保存要求，不借适配重写工作流。已有单独确认的配置变更（agent/model、不自动换型）继续保留。若宿主无法执行原步骤，报告具体能力缺口并提供选项，不自行降低证据标准或转移角色职责。

| 编号 | 文件或组件 | 改动前逻辑 | 拟调整内容 | 对应目标 |
| --- | --- | --- | --- | --- |
| A | `skills/poteto-mode/SKILL.md`、`worker.md` | 已有目标重述、流程选择、规划、委派、审查、验证与证据汇总；部分流程会写计划并等待确认，重派会携带前轮材料。未要求每次实现前确认本试点的团队与验证方案，也未指定 Home Repo 任务入口 | 在现有步骤补充：实现前确认范围、团队与验证方法，允许反馈调整；主 agent 在 Home Repo 维护任务入口，派工引用已确认方案；收尾将最终提交与审查结论、验证证据、未覆盖项对应。新增职责、扩大范围或新增验证成本时确认。已有目标、范围、版本、证据以及各技能的重试/失败处理继续沿用，模型段落引用 C；任务过程中维护各 MR 的本地描述和审核版本索引，全部 tickets 完成并集成验证后由主 agent 集中建 MR；worker 不自行发布 ticket MR | 增加的是本试点的确认条件和记录位置，不重建规划、派工或报告流程 |
| B | 新增 `skills/poteto-mode/references/t3-runtime.md`、`codex-runtime.md`、`pi-runtime.md` | 已有 Cursor 工具用法和 Claude adapter；没有本方案的 T3、Codex、Pi 调用说明 | Codex/Pi 说明各自的技能加载、文件路径、提问/计划/执行工具和实际可用子任务能力；在 T3 中运行时引用同一份 t3-runtime，处理模型参数、隔离目录、完成通知及取消。不新增角色分类或交接流程 | 将客户端差异与 T3 编排能力分开处理，同一技能包供 Codex/Pi 读取 |
| C | `skills/setup-pstack/SKILL.md`；新增 `skills/poteto-mode/references/model-config.md`、setup-pstack 下的 `scripts/resolve-role.mjs` 与 `scripts/test/resolve-role.test.mjs` | setup 已检测模型、展示配置供用户确认，并按预算写共享配置；Cursor/Claude 使用各自规则路径。配置有九个单值或列表项，缺项用默认值，支持继承模型，工具拒绝型号时允许换型并告知用户 | 保留九个配置项、列表席位语义及 setup 的确认步骤；值扩展为 agent/model，改用 `~/.config/pstack/roles.json`。说明文件与解析脚本落实“当次指定 > 全局配置”；删除硬编码默认型号、预算调档和自动换型，缺配置或不可用时报错 | 改变配置格式、路径和失败处理，不把已有模型配置能力描述为新增 |
| D | §6 列出的技能与 playbook | 技能共享 mode/setup 规则，也有各自派工和报告步骤。swarm 已要求自包含任务、版本与证据，缺口不算通过；feature 要求特定场景用 arena，mode 要求 review 前 no-comments；interrogate 只保留实际运行证实的问题 | 在原调用步骤引用 B/C，增加任务入口及已确认方案链接；原流程要求的 arena/no-comments 纳入团队方案供用户确认和反馈，确认后照原流程执行；保留 interrogate 证据标准。按 §6 替换宿主不可用的工具/目录，按已确认项目要求处理提交与发布；补齐 babysit/recall 平台选择、autopilot 提早发布限制和 multi-phase-plan 的 ticket/MR 区分，worktree-cleanup 明确专用范围 | 保留原任务方法与职责；增加确认环节，替换实际环境中不兼容的调用 |
| E | `agents/poteto-agent.md`、`docs/harness/claude-code.md`；`agents/comment-sicko.md` 仅作为原样打包的源文件 | poteto-agent 带默认模型，缺路径时搜索最高版本插件；comment-sicko 可直接删除注释；Claude adapter 映射 Cursor 工具和模型，非 Claude 型号可降级为会话模型，未区分 T3 委派 | poteto-agent 使用父任务提供的安装路径和已解析模型，缺路径则返回问题；保留 comment-sicko 原有注释编辑职责，不改成只读建议。Claude adapter 按 §5 选择原生 Agent 或 T3 delegate_task，取消非 Claude 型号自动降级 | 读取正确安装副本并调用所选模型，不重新分配原角色的工作 |
| F | `scripts/generate-pstack-harness-trees.mjs`；新增 `scripts/test/pstack-harness.test.mjs` | 仅生成 Claude Code 插件安装目录并注入 adapter；frontmatter 按 LF 解析，路径键混用平台 relative 与 POSIX 字符串，执行位取 stat；现有链接检查未覆盖 Codex/Pi 仅安装 skills 的目录结构 | render 同时生成 Claude 插件与 Codex/Pi 共用技能两个目录；复制必读规则与 agent 定义并重写引用；文本规范为 LF、内部路径键使用 `/`、源文件模式取 Git index；按 §7 检查 Windows 产物模式 | 两种安装产物均带齐必读文件，生成结果不因换行、路径分隔符或执行位读取差异而错误 |
| G | `scripts/check-pstack-docs.mjs`、新增 `scripts/check-pstack-runtime.mjs`、`.github/workflows/validate-plugins.yml` | docs 脚本检查命令、计数、链接和 setup 中的型号；CI 检查插件、生成树和指定 `.test.ts`，未接入 docs 检查，也无新配置与 T3 规则检查 | 命令检查支持 Pi /skill:name；CI 加入角色解析 `.mjs` 测试、生成器跨平台测试、docs 与 runtime 检查；检查源树及两种安装树的引用目标存在且不越界；扫描 §8 列出的废弃配置路径、默认型号与派工写法 | 自动检出已知配置与打包回归；实际 agent 行为仍由隔离试点验证 |
| H | `.claude-plugin/marketplace.json`、`pstack/plugin.json`、`pstack/.cursor-plugin/plugin.json`、`pstack/README.md`、`docs/guide/01-setup.md`、`docs/guide/10-recipes-and-pitfalls.md`，以及 §8 指定的 guide 06/07/09 章节、`skills/poteto-help/SKILL.md` 及其 `references/prompting.md`、`recipes.md` | marketplace 名为 cursor-plugins，仓库与安装说明指向 cursor/plugins；多份 manifest 保持上游版本，指南介绍旧模型配置、继承别名及 Cursor 自动运行方式 | marketplace 改名 wegatron-plugins；仓库/安装链接指向 wegatron/cursor_plugins；同步两份源 manifest 版本；改写全局配置、安装命令与开工示例，移除 auto/inherit-parent 推荐，标明非 T3 的 Cursor 参考章节 | 用户按文档安装 fork，使用与技能正文一致的配置和操作步骤 |
| I | `harness/pstack/**` | 已是生成产物，当前仅有 Claude Code 插件安装目录，包含 skills、agents、guide 和 adapter；没有 Codex/Pi 专用的共享技能产物 | 用 F 的生成器更新 Claude 插件目录并新增 Codex/Pi 共用目录，提交生成结果；--check 对比两棵树，不直接编辑产物 | 安装得到的内容与源文件生成结果一致 |
| J | `F:/zsw/agent-config/` 的 `catalog.json`、`README.md`、`agent_config/packages.py`、`agent_config/importer.py`、`scripts/install-plugins-and-packages.py`、`tests/test_integration.py`（后续安装切换阶段） | 配方和识别代码使用上游来源；Claude 安装 pstack@cursor-plugins，其余客户端从 Claude 插件目录抽取技能；Skills CLI 检查仅判断同名成员存在，已存在便跳过；启用新插件不会停用旧插件，Codex/Pi 共用技能目录 | 按 §7 更换配方及导入识别来源；检查锁记录来源和 skillPath，旧同名文件需重装；验证 fork 内容后停用旧 Claude 插件；Codex/Pi 同步切换同一共享技能包，Hermes 暂停分发；安装失败保留错误、不启用新插件 | 安装检查能区分上游与 fork；切换后只有一个 pstack 插件启用，失败可恢复旧状态 |
| K | `F:/zsw/agent-config/skills/coding-style/SKILL.md` 与 `doxygen_cpp_example.md`；pstack 的 A/D/E 加载位置 | 三个项目标准独立存在，pstack 未显式要求各阶段读取；coding-style 原允许较广的解释性注释 | Design 引用 code-design，Implement 引用 coding-style，普通 Review 引用 code-quality-review；独立执行者自行加载。coding-style 直接引用 comment-sicko 定义，不复制判定细则，Doxygen 只规定格式；interrogate 的运行证据标准不变 | 复用现有流程并应用用户标准，不复制技能或新增固定角色；coding-style 本次已单独授权修改 |

### 需确认的设计摘要

建议全局配置使用 `~/.config/pstack/roles.json`；安装目标包括 Claude Code、Codex 和 Pi。保留 `harness/pstack/claude-code` 插件目录，新增 `harness/pstack/portable` 供 Codex/Pi 安装同一批技能，避免共享目录被两套不同内容互相覆盖。Claude marketplace 名使用 `wegatron-plugins`，插件名保留 `pstack`。分别验收三个客户端的技能发现、规则加载、路径和工具调用；运行在 T3 中时再验收委派、结果回传与版本核对。具体可用组合以实测为准，不把安装成功等同于全部编排能力可用。主入口仍为 poteto-mode。

实施授权分两部分：A–I 是 fork 改造与隔离验证；J 是真实客户端安装切换。先完成 A–I 并交付验证结果，再按已确认的客户端范围执行 J。本文确认不等于授权发布、发送消息或执行真实业务任务。

表中“改动前”描述本地基线，J 还包含 agent-config 现有代码；“拟调整”是待实施设计，不能视为已实现。当前约定以本文为准，[审查处理记录](./t3-adaptation-review.md) 区分本轮处理结论与已被替代的历史决定。不新增交接流程说明文件；B 提供客户端/T3 说明，C 提供配置说明，原有交接和报告要求在原位置补充。

## 2. 当前调用链与确定的问题

入口 `poteto-mode/SKILL.md` 根据任务读取 `playbooks/*.md`，流程再调用 architect、swarm、arena、interrogate 等技能。setup 维护共享的角色模型配置，mode 定义默认值与子 agent 行为，swarm、arena 等读取该配置并补充各自的派工步骤。子任务入口还读取 `worker.md` 和 `agents/poteto-agent.md`。本方案修改这些已有规则的配置格式与执行方式，不将它们视为原先缺失的能力。

当前生成器从 `pstack/` 复制技能、agents、guide 与 Claude adapter 到 `harness/pstack/claude-code/`，通过 `classify` 识别 Cursor 术语，并在技能 H1 后插入 adapter 链接。Claude marketplace 指向该目录。现有 agent-config 的 Codex 配方也从此目录安装，但 Skills CLI 只安装技能文件夹，不等于安装插件级 agents 和 docs。

与已确认的试点要求相比，以下行为需要调整；它们并不都是上游缺陷：

- mode、swarm、arena 从旧 `.cursor` 路径读取模型，允许替换模型或省略 model；Claude adapter 也允许非 Claude 模型降级到当前模型。
- `worker.md` 禁止子 agent 调用向用户提问的工具，要求可逆选择自行处理，并对部署、删除数据等操作停止；需补充遇到范围外业务决策时返回主 agent，保留宿主审批。允许团队聊天、工单更新等外部操作直接推进的条款位于 mode 的 Autonomy 段，应按实际用户授权执行。
- feature 对多种实现形态强制 arena；mode 要求 review 前调用 no-comments，而 comment-sicko 会编辑注释。若开工摘要未包含这些成员和写入范围，继续按原规则执行会超出本试点已确认的分工。
- feature、bug-fix、refactoring 已要求整理有序的小提交，并在末尾调用 Opening a PR。本方案保留按改动意图和依赖组织提交，不强制每 ticket 一个提交；将描述编写提前到 task 开发过程中，为每个拟议 MR 逐步维护本地草稿，并附对应提交范围/diff 和验证结果，供用户提前审核、反馈调整。整个 task 的所有 tickets 完成且集成验证通过后，再按用户确认的划分集中推送，并在项目实际使用的平台创建一个或多个 MR；不按 ticket 单独创建远端 MR，也不默认使用 GitHub。
- 现有 Claude Code 插件安装目录包含插件根 docs，但 Skills CLI 抽取技能目录时不等于复制整个插件；新增必读引用需按实际安装目录验证。T3 delegate_task 只传任务文本、不继承父对话，必须在派工包中提供规则和任务入口；原生子 agent 的上下文行为以其工具说明为准。

基线检查：`node scripts/check-pstack-docs.mjs` 通过，发现 59 skills、22 playbooks、2 agents；`node scripts/generate-pstack-harness-trees.mjs --check` 失败。当前 `core.autocrlf=true`，swarm 源文本为 CRLF；生成器 frontmatter 匹配只接受 LF。对同一文本仅在内存中规范换行后匹配成功。这是改动前已存在的 Windows 生成阻塞，不是本方案引入的问题。

## 3. 角色、团队与配置

### 3.1 角色是职责，实例是一次执行

主 agent 沿用当前会话，负责需求沟通、方案与团队计划、整合及验收，不通过配置重启自己。主要实现委派，小范围收尾修正可自行完成。

上游 poteto-mode 已能根据任务选择 playbook、组织子任务并推进验证和交付，不需要用户逐步提供提示词。本方案保留这些机制。A 要求实现前确认改动范围、分工和验证方法；派工时提供任务入口、源码位置、版本、可写范围及完成条件；收尾时把最终提交与审查、验证证据及未覆盖项对应。主 agent 负责维护这些任务记录。新增角色、扩大范围或新增验证成本时请求确认；修复重试与受阻处理沿用当前技能/playbook 的原有规定，不增加通用轮数上限。模型格式、选择优先级和错误处理属于 C，mode 原模型段落只引用 C 的说明，不再定义第二套默认值。

B 新增客户端说明 codex-runtime.md、pi-runtime.md 和共享的 t3-runtime.md；Claude 继续使用既有 adapter。C 的 model-config.md 说明 §3.2 的新格式与解析方式。§4 的 Home Repo 记录、交接和交付差异直接补到已有 mode、worker 和相关派工步骤，不新增 task-handoff.md，也不新增 roles.md 或另一套角色分类。worker.md 继续保存子任务共同约束，playbook 继续决定分工，已有派工与结果要求继续保留。

保留上游的三个层次：主 agent 选择 playbook；playbook 决定调查、设计、实现与验证工作的顺序和拆分；swarm、arena、interrogate 等技能决定切片、竞争或审查的执行形式。调查者、实现者、审查者等名称描述本次职责，不另设 investigator/implementer/reviewer 等配置键。poteto-agent、generalPurpose、comment-sicko 是行为定义或宿主 agent 类型，也不等同于模型配置项。

模型配置项沿用上游名称及分类，见 §3.2；feature/refactoring、bug-fix、perf-issue、hillclimb 仍可各选不同执行端和模型，不统一合并成 implementer。一个子任务兼做多项工作时，按调用它的 playbook/技能既有配置项取值，并在团队计划写清，不凭职责名称重新映射。组队时一次性预检本次会用到的配置项、列表席位及审查独立性；主 agent 自己完成的工作不需要额外子任务配置。

本试点的不同模型审查针对功能实现：最终 reviewer 使用不同于该范围功能实现者的模型，且使用独立会话。comment-sicko 仅按原职责编辑注释时，不因此扩大到“所有写过文件的模型都必须不同”或强制引入第三模型；若后续处理实际修改了功能逻辑，该部分按实现改动重新确定独立审查安排。注释修改由 no-comments 调用者按原流程检查，不能以自我报告代替复核；团队确认时说明覆盖范围。

agent 表示执行端，不表示模型厂商：同一 claudeAgent 可运行 Gemini，也可运行 Claude。普通独立审查比较实际模型身份；arena 的跨 vendor 裁判还检查模型厂商。明确命名的 claude-/fable-、gemini-、gpt-、kimi-、MiniMax- 系列按已知厂商归属判断，Fable 与 Claude 同厂商。不透明 default/自定义路由名须确认底层模型，不能用执行端代替厂商。

模型 ID 发送给工具时保持原值。比较身份优先使用宿主明确映射或实际回报；本会话已有请求 gemini-4-neon[1M]、executedModel=gemini-4-neon 的配对证据，可据此比较，不能推广成任意删除命名空间、-fast、版本或 effort 后缀的算法。明确不同的型号无需目录另有 canonicalId 字段；仅在别名/代理名关系无法证明时报告身份未确认。记录 requestedModel 与实际可得的 executedModel，后者缺失则如实记录。开工前发现冲突即提示；执行后身份不符时，该轮不算满足不同模型审查，不自动换型。

| 任务 | 建议分工 | 进入实施的条件 |
| --- | --- | --- |
| 只读分析 | 沿用 Investigation/how 的分析步骤，按需委派调查 | 明确问题与只读边界；交付分析即结束 |
| 局部 bug 修复 | 沿用 Bug fix 的调查、修复与验证顺序，按试点约定增加独立审查 | 调用链、根因证据、修复范围和验证路径已确认 |
| 跨模块功能 | 沿用 Feature 的主 agent 设计与实现委派，按独立文件/模块拆分 | 公共契约先确定，再允许并行写入 |
| 多个可行设计 | 批准使用 arena 后，沿用候选方案与裁判流程 | 竞争方向、模型席位、人数和评价标准纳入团队计划 |

开工摘要同时确认成员职责、写入范围、依赖、并行上限和解析后的 agent/model。后续自动启动与重派已批准的角色；新增职责、竞争席位或扩大并行规模时再确认。前期走读可使用完成需求理解所必需的只读调查，不将其扩展为未经批准的实现团队。

### 团队方案确认与反馈

主 agent 按上游 playbook 提出团队后，在开工摘要中单列团队方案，请用户确认或调整。每名成员写明本次职责、为何需要独立执行、使用的上游配置项及列表席位、最终 agent/model、负责的任务与可写文件、依赖关系、并行安排和预期交付。主 agent 自己承担的工作也列出，不把职责名称误当成新增配置键。

用户可以要求增减成员、合并或拆分任务、替换 agent/model、改变并行顺序。主 agent 根据反馈修订方案，重新检查模型可用性、写入冲突和审查独立性，说明调整后的影响；存在无法满足的条件时给出具体原因与替代选择。只有用户确认修订后的团队方案，才启动该团队的实现及后续审查/验证流程。确认可与整个开工摘要一次完成，无需重复询问。

当次模型或席位调整只作用于当前任务，除非用户明确要求保存，否则不改全局配置。确认后的原定阶段自动推进，同一分工的重派不重复确认；新增职责、增加席位/并行规模或更换已确认的执行端/模型时，展示团队变更并确认后再派工。前期必要的只读走读仍按上一段执行，不借走读名义提前启动拟议实现团队。

### 3.2 全局配置

建议路径为 `~/.config/pstack/roles.json`，Windows 对应用户主目录下的 `.config/pstack/roles.json`，不使用项目覆盖、额外预算文件或环境变量查找链。

结构示例，尖括号内容在 setup 中由实际能力枚举替换，不能当成可调用 ID：

```json
{
  "feature, refactoring": { "agent": "<可用执行端标识>", "model": "<精确模型ID>" },
  "swarm workers": { "agent": "<可用执行端标识>", "model": "<精确模型ID>" },
  "interrogate reviewers": [
    { "agent": "<可用执行端标识>", "model": "<另一模型ID>" }
  ]
}
```

全局文件路径仍为 roles.json，但键沿用上游的模型配置项，不表示一套新增职位。原来单模型值改为一个 agent/model 对象，原来模型列表改为 agent/model 对象列表：

| 保留的配置项 | 值的形状 | 原有用途与数量语义 |
| --- | --- | --- |
| `feature, refactoring` | 对象 | Feature、Refactoring 的实现委派 |
| `bug-fix` | 对象 | Bug fix 的实现委派 |
| `perf-issue` | 对象 | Perf issue 的实现委派 |
| `hillclimb` | 对象 | Hillclimb 的实现委派 |
| `judgment and prose` | 对象 | 判断和文字类子任务 |
| `swarm workers` | 对象 | 普通 swarm worker、机械修改及原 mode 指定的验证工作；切片数由任务拆分决定 |
| `arena runners` | 非空对象列表 | 候选方案席位；按原 arena 约束至少两名，名单列入团队计划 |
| `arena cross-judge pool` | 非空对象列表 | 裁判候选池，按原规则选择一个符合条件者，不是全部启动 |
| `interrogate reviewers` | 非空对象列表 | 调用 interrogate 时每项启动一名审查者，名单列入团队计划 |

agent 在 T3 环境表示可解析为执行端的标识；先匹配精确 providerInstanceId，或在唯一匹配时使用 driverKind。同一 driver 存在多个实例时要求明确选择。凭据、权限、项目目录和工具状态不进入此文件。保留上述列表对候选/审查席位的数量语义；没有额外的团队人数配置，配置列表也不构成启动任务的授权。

无 T3 时，agent 的客户端标识采用 claudeAgent、codex、pi；配置为 T3 专有实例 ID 而原生宿主不能明确对应时，报告该项在此环境不可执行，不猜测或改写。model 保留精确 ID，原生工具仅有 opus 等短别名时，只有宿主明确提供到所选精确 ID 的映射才调用；否则提示使用可表达该 ID 的 T3 环境或用户当次指定原生别名。别名只承诺在适用宿主执行，不称其跨环境可移植。

原生 setup 读取同一文件，保留当前环境不能验证的已有条目并标为“此环境未验证”；只修改用户明确选择的条目，不将原生短枚举自动覆盖到 T3 精确 ID。单一配置是唯一持久选择来源，不代表每个目标都能在所有宿主运行。原生会话从实际工具/模型列表核验，不调用不存在的 orchestrator_capabilities。配置解析成功与目标可执行分别报告。

当次指定优先于全局配置。单值项或明确选中的列表席位按 agent/model 字段合并，再校验整个组合；只改 model 时必须确认它在最终 agent 下可用，不自动跨 provider 寻找替代。当次明确给出完整席位列表时用该列表替换对应全局列表，不默认增加席位；团队计划仍需确认。缺配置项、缺字段、JSON 损坏、模型不可用均返回具体问题，暂停依赖它的派工。未知键按拼写错误处理；未用到的配置项不要求全部填写。

`setup-pstack` 枚举实际工具能力，展示角色配置并写入用户选择，保留未改动的条目。旧 `.cursor` / `.claude` 配置仅可作为显式迁移的输入，运行时不回退读取。示例模型 ID 不内置为默认值；主 agent 是当前会话，不增加 inherit-parent/auto 隐式分支。

T3 的 capabilities 是短列表，不是完整模型目录。检查 canRunChildTask，跨 provider 同时检查对应的跨 provider 能力及 constraints；不因 models 非空就当成可运行。指定模型未出现且目录截断时，用 `orchestrator_capabilities({search: <指定模型>})` 定向补查，不把短列表缺席当成不可用。这属于同次能力发现的补全，不是每次派工重复刷新。解析后只向工具传真实 providerInstanceId 与精确 model；不可唯一解析时暂停依赖它的派工。

`resolve-role.mjs` 使用 Node 标准库：输入配置文件、上游配置项名称和可选当次覆盖，成功输出所选的一项或多项 agent/model 及来源，失败输出错误并非零退出。它只做本地解析与结构校验，不调用模型、不派工；可用性验证由主 agent 对照宿主能力完成。推理档位沿用宿主默认，用户当次指定时才通过实际 options 传入，不在首版配置文件增加字段。

最小 CLI 契约：`node <脚本路径> --role "<上表配置项>" [--entry <从0开始的席位索引>] [--agent <标识>] [--model <ID>] [--override-file <当次指定文件>] [--config <文件>]`。默认配置为 `os.homedir()/.config/pstack/roles.json`；--config 仅为测试/显式迁移输入，不引入项目覆盖。--override-file 只接收用户本次明确指定的配置项及同形状值，用于完整列表替换，与 --agent/--model 互斥；该临时文件不成为第三层持久配置。列表项的字段覆盖必须指定 --entry，不能把一个模型广播给全部席位。单值项不接受 --entry；缺配置时不能用索引凭空造一个列表，完整列表须通过 --override-file 提供。

成功退出 0，stdout 单行 JSON 为 `{ok:true,role,entries:[{index:0,agent,model,source:{agent:"override或global",model:"override或global"}}]}`，source 的实际值为 override 或 global。单值项返回一项，列表默认返回全部，--entry 返回指定项且保留原索引。失败退出 2，stdout 为 `{ok:false,error:{code,message}}`。错误码仍为 INVALID_ARGUMENT、INVALID_CONFIG、MISSING_ROLE、MISSING_FIELD、CONFIG_IO；缺配置项使用 MISSING_ROLE，不表示新增职位。配置缺失但当次完整指定所需值时可执行；部分覆盖后仍缺字段时报错，已有配置损坏不忽略。未知键/字段、对象与列表类型不符、空列表和越界索引均拒绝。脚本不写文件，诊断写 stderr，不打印其他配置项内容。

各 playbook/技能继续读取原有配置项，不重新归类为通用实现者。没有专用条目的帮助任务仍按 mode 的 judgment and prose 或 swarm workers 类别选择并记录。普通独立 review 可在确认团队中选 interrogate reviewers 的一个席位，不因此调用整个 interrogate；调用 interrogate 时按其完整列表启动。arena 按原要求规划至少两名候选并选择跨厂商裁判，候选无产物或裁判缺席时沿用原技能的继续/披露规则，不把跳过记为完成了裁判审查，也不另加“无裁判一律失败”。候选池按既定厂商条件选人不是失败后自动换型；工具拒绝已选模型时先报告，换型须遵循用户确认约定。显式缩减计划席位或改变模型要在团队方案说明。

## 4. 阶段、交接与证据

本节是对已有规则的修改说明，不对应一份新增 task-handoff.md。上游 multi-phase-plan 已产出计划文件并等待用户明确开工，figure-it-out 已记录目标、范围、阶段和证据，swarm 已定义派工/返回内容，session-pickup 已恢复历史工作。保留这些步骤，仅改变本试点要求的保存位置、确认条件和交付对应关系。

修改位置明确如下：在 mode 的任务启动处增加 Home Repo 入口定位/维护和团队确认；在 mode 的重派要求及 worker 的返回要求中补入口、已确认方案和报告位置；在 swarm/arena/interrogate 的已有派工说明中引用这些材料；在 session-pickup 优先读取任务入口并核对版本；在 mode 收尾及相关 playbook 中将最终提交对应到审查和验证证据。目标、范围、完成条件、SHA、证据及缺口已在调用处规定的，不再建立一套字段表重复定义。

沿用项目 `AGENTS.md`、`workflow.md` 和知识入口确定 Home Repo、实际源码仓及任务目录；不把本机 F 盘路径写入通用技能。未配置 Home Repo 时，先检查项目已有任务目录，仍无法确定才询问保存位置。已有 spec、计划与证据文件在任务入口中建立链接，不强制复制内容或重建同用途文档。

阶段为走读、待开工确认、实施、自测与独立审查、验证、整合交付、短复盘。阻塞记录附着于实际阶段，不能被当作通过。只读任务在分析交付后结束。

任务 README 由主 agent 单独维护，记录需求/spec 链接、确认范围、基线与 worktree、团队、当前阶段、授权验证、待决策事项和报告索引。规格已有权威位置时链接原件。每个执行实例使用独立的报告文件；日志等大文件按项目约定放 data/evidence，不复制进每条派工消息。

继续使用上游已有的派工说明，保留各调用处要求的目标、职责/范围、完成条件、验证方法、输出和版本信息。补充本试点任务入口、已确认 spec/团队方案的链接，以及本次实际源码路径与报告位置；T3 的规则文件路径由 B 规定。源码有未提交修改时先形成可定位的候选提交或保存明确的补丁与文件树标识，不能拿 HEAD 代表工作区内容。这里的“派工包”只是这条任务说明和所引用的文件，不是新的格式、程序或平台。

保留已有结果状态、证据和缺口要求；补充实际 agent/model 记录，检查所报告版本与本次交付版本对应，报告纳入任务入口索引。review 发现写触发条件、调用路径和后果。不同审查方法沿用各自的证据标准：调用 interrogate 时只保留运行证实的问题，不能因环境不便运行而把它改成源码审查；用户选择普通源码 review 时，明确该方法及尚未运行的验证条件，不冒充 interrogate 的结果。

reviewer 先读 spec 和 diff 形成判断，再核对实现者的自测报告。原始材料可共享，独立结论不能由实现者摘要代替。验证按已授权范围自动执行；新增设备、外部协作或显著成本时先提供可执行选项。

修复限制在确认范围。主 agent 核实每个发现后接受或说明异议，新一轮委派带上前轮发现、修复说明与新版本。修复、重试、失败和受阻处理沿用实际调用技能/playbook 的原规定，不另设统一的“修复—复查”轮数上限。例如 swarm 对不合格报告重派一次后记录缺口，no-comments 对第二次被拒绝的报告判失败；不把这些专项规则扩展为所有任务的停止条件。模型替换仍遵循 C 的已确认配置规则，T3 工具失败按实际返回处理，不能将沿用重试流程解释为恢复自动换型或轮询。

开发期间允许小步提交。交付前按改动意图和依赖整理历史，去除临时修补和无关修改。小 ticket 通常一个提交；包含多个可独立理解、验证或回退的改动时，保留多个有序提交，不强制 ticket 与 commit 一一对应。最终合入历史中的提交满足项目的构建与测试要求。失败测试与修复可在开发分支分开保留；若项目要求合入的每个提交均通过测试，最终将二者整理为同一可通过的提交，并保留失败复现证据。多个 ticket 仍按依赖顺序整合到已确认分支。

保存开发阶段的检查证据；整理历史后文件树和环境相同才可沿用，发生冲突解决或组合变化则补验。复盘记录负责人投入、等待、返工、知识复用；实际拿不到的 Token 数据标记缺失。

### 交付方式与托管平台

提交整理、交付说明、远端评审和合入是不同操作。先读取实际源码项目的 AGENTS.md/workflow.md、remote 和已有评审约定，再决定交付方式；pstack fork 在 GitHub 上不代表使用它开发的项目也在 GitHub。

以 task 为完成与集成验证单位，以可独立审查、按依赖安全合入的改动为 MR 单位。一个 task 可拆成多个 ticket，每个 ticket 可包含多个有序提交；task、ticket、commit 与 MR 不固定一一对应。开发期间在 task 集成分支汇总成果，所有 tickets 完成且最终组合验证通过后，再按已确认方案推送对应分支，创建一个或多个 MR。分支名和目标分支遵循项目约定，不擅自指定 main/master。

ticket 完成仅表示该子任务的实现与验证完成，不自动触发远端 MR。并行实现可使用临时分支/worktree，最终整合到 task 分支；这些临时分工不直接决定 MR 数量。规划时由主 agent 提出 MR 划分方案，说明改动意图、包含的提交/范围、依赖关系、分支安排和合入顺序，供用户确认或调整。交付前若实际改动导致划分变化，更新方案并确认，不机械按 ticket 拆分。

多个 MR 分批合入时，各中间状态须满足项目构建、测试和行为要求。只有整体组合才能工作的改动不为缩小 diff 强行拆开；无法形成安全且清楚的边界时保留单个 MR。依赖 MR 根据平台能力使用依赖关系或适当的目标分支，避免重复显示前序 diff；不能假定平台自动处理依赖。最终拆分结果与集成验证的文件树核对，重排、解决冲突或更新基线影响行为时补验。

任务入口保存整个 task 的总览、MR 列表及合入顺序。每个 MR 独立说明目的、范围、验证和前置依赖，关联相关 tickets；沿用 Opening a PR 的说明要求及 technical-writing、unslop 写作规范，项目模板优先。不把子 agent 报告直接拼成正文。评审反馈更新对应 MR 及受影响的后续 MR，重新检查组合结果；不因修复次数自动增加 MR。

### 在任务过程中维护本地 MR 草稿

MR 描述在开发过程中逐步形成，不等整个 task 完成才撰写。MR 划分确认后，在 Home Repo 的任务目录为每个拟议 MR 建立独立的本地描述文件；沿用项目已有位置，没有约定时使用 `tasks/<任务>/mrs/01-<主题>.md` 等稳定文件名，并在任务 README 建立索引。这些是本地文档，不是远端 draft MR，创建它们不会推送分支或创建远端评审单。

开始时写清目标、预计范围、关联 tickets 和前置依赖；对应实现逐步完成时，更新为实际改动与取舍；得到验证结果后补充证据和未覆盖项。待实现、待验证的内容明确标注，不提前写成已完成。主 agent 对描述负责，子任务返回的提交和证据用于更新草稿，不要求子 agent 并发编辑同一文件。

每个小 MR 形成可审阅的改动后，主 agent 提供该草稿链接和对应提交范围或独立 diff，让用户可在其他 tickets 继续开发时提前审核。任务入口分别记录描述/代码审核状态、审核所对应的版本及反馈；仅阅读或确认描述不等于代码审核通过。用户反馈及时写回草稿及实现，需要超出范围的调整按已有确认规则处理，不因等待非阻塞反馈暂停无依赖的其他工作。

MR 边界、实现或验证结论有实质变化时更新草稿，并向用户指出相对已审版本的差异；此前审核只覆盖当时的内容，不自动覆盖新变更。完成整个 task 后，核对最终提交范围、依赖、验证状态和草稿一致，再按已有发布授权集中推送并创建全部已确认 MR。远端标题/正文使用各自最新本地草稿，发布时替换本地路径为评审者可访问的证据位置；本地审核版本信息留在任务索引中。创建成功后将远端链接回填索引，后续反馈继续更新对应草稿和 MR。

整理历史仅改变 SHA 时，核对该 MR 相对依赖基线的完整 diff、范围及相关上下文；审阅内容未变可沿用代码审核，在索引记录旧/新版本映射，不仅因 SHA 变化就全量重审。patch-id 只作辅助，不能单独证明二进制、空白敏感或基线变化无影响。内容、范围、相关基线或冲突解决有实质变化时展示增量并复审受影响部分；运行证据复用仍按文件树与环境条件判断。

- 本地交付：整理提交、分支或项目要求的补丁，给出改动原因、范围、验证证据和未完成事项；没有远端评审需求时到此完成，不额外创建 PR。
- 平台评审：项目使用 PR、MR 或其他评审单时，按该平台的已有工具与模板创建。保留上游简洁说明的目的，但不把 GitHub 标题、正文格式、draft 状态或 gh 命令强加给其他平台。
- 推送与合入：依据本任务已有授权和项目目标分支执行，不把“交付完成”或“已创建评审单”等同于获准合入。缺少必要平台信息时先准备本地可审阅结果，再询问缺失信息。

保留 Opening a PR、Shipping 等上游 playbook 文件名便于跟踪更新；其执行内容增加按项目交付方式选择的步骤。Opening a PR 的描述编写部分在任务过程中按每个拟议 MR 执行并持续更新，本地审核与开发可交替进行；远端创建部分由主 agent 在整个 task 完成后集中执行。ticket 子流程返回提交、证据及描述更新素材，不自行调用远端发布步骤。task 的分支与 MR 安排纳入开工摘要；已有推送/建 MR 授权时不重复确认，合入权限仍单独遵循项目和用户要求。不新增统一托管平台框架，也不自动迁移业务仓库到 GitHub。

## 5. T3 执行协议

### 客户端适配与 T3 编排的关系

Claude Code、Codex、Pi 是加载并执行技能的客户端，T3 是可为这些会话提供委派工具的运行环境。判断当前客户端与是否暴露 T3 工具分两步，不能因为使用 Codex/Pi 就假定存在 delegate_task。

- Claude Code：保留插件与 agents 注册方式，读取现有 Claude adapter；T3 工具可用时转读 t3-runtime，而不使用不兼容的后台 Agent 参数。
- Codex：codex-runtime 说明当前客户端技能入口、安装位置以及实际暴露的文件/命令/计划/提问/子 agent 工具；按工具 schema 调用，不能把 Cursor Task 参数直接照搬。T3 工具存在时按下文委派。
- Pi：pi-runtime 说明技能发现、显式 `/skill:poteto-mode` 调用、相对资源读取和当前会话工具。Pi 支持 `.agents/skills/` 与 `~/.agents/skills/`；新建项目技能优先沿用已有项目目录，否则使用 `.agents/skills/`。子任务能力由实际工具或已启用扩展决定，不假定它原生提供 Claude Agent。T3 工具存在时按下文委派。

Codex/Pi 共用的安装内容包含两份客户端说明，技能入口按当前宿主只读取适用的一份，说明中再按需读取共享 T3 规则。未能确定宿主或缺少必需工具时报告具体问题。没有 T3 时可使用客户端已提供且满足任务约束的原生能力；缺少跨模型、后台或隔离能力的步骤标为受阻，不能改成主 agent 自行完成来冒充原流程。首版不额外开发 Pi 调度扩展或新的编排服务；若完成该步骤确需扩展，应列明依赖供用户选择。

Pi 安装与入口依据：[Pi Skills 文档](https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/skills.md)。本次只读探测在当前 PATH 中未找到 pi 命令，故尚未验证 Pi 的实际启动和工具配置；这不改变适配目标，实施时须先准备可运行环境再验收。

### T3 工具调用

`t3-runtime.md` 维护执行选择与工具语义，读取当前工具 schema，不复制完整 API 文档。

- 在第一次 T3 委派前调用 orchestrator_capabilities，并按 §3.2 补全指定模型查询；用户指定新 provider 或发生相关错误后再刷新。按配置精确解析目标，缺能力时报告，不替换模型或偷偷换执行通道。
- 原生子 agent 仅在同 provider、同步前台、无独立 checkout、无额外 options、原生工具直接支持所选模型身份时使用。Claude 原生 Agent 需 run_in_background:false；其 opus/sonnet 等枚举不能凭名称猜测成 T3 精确模型 ID。不能证明精确匹配时使用能精确选择该模型的 delegate_task。跨 provider、独立 checkout、后台任务、特殊设置或用户点名 delegate_task 均使用 T3 委派。执行方式在团队计划中记录，不用原生工具绕过不可用的 T3 目标。
- T3 委派子任务只收到派工包；无论原生还是 T3 派工，都显式提供必需材料，避免依赖隐式继承。主 agent 提供当前安装副本的绝对规则路径；跨机器路径不可访问时，先确保材料在目标机可读并提供目标路径。首轮验收只覆盖本机。
- 独立写入由 T3 `isolation: worktree` 创建。该工具描述为从 parent commit 创建且不含未提交修改，没有 base/branch 参数；不能把派工文本里的 SHA 当作已选择的基线。启动前记录父会话项目与实际源码仓的对应关系，启动后核对返回 checkout 的 git toplevel、remote、HEAD，再允许写入。
- 跟随 delegate 返回的 next/完成通知；不轮询 task_status 或以 sleep 等待。记录 taskId、链接、版本与产物。需要停止用 task_cancel。
- 新 review/复查使用新 delegate_task，不能用 thread send 绕过委派生命周期。小修正主 agent 自行处理，不为每个小改动新增委派。
- 子任务缺业务决策时返回主 agent；宿主必须向用户发起的审批照常显示。子任务默认无再委派权限，只有派工包明确批准的子分工才允许启动。
- 主 agent 汇总并核实结果；子 agent 无权扩大范围或宣布整个任务验收完成。

没有 T3 工具时仍可执行不需要委派的读取与分析，但不能宣称跨模型团队已运行。原生 Claude adapter 的可支持操作沿用实际工具能力，取消非 Claude 模型自动降级。Cursor 特有控制工具、PR watcher 等不能机械替换成不等价能力；已批准的必要验证缺失即报告缺口。

### Home Repo、源码仓与依赖基线

Home Repo 保存任务材料，不自动等于 T3 项目源码目录。从项目列表核对实际源码仓对应 projectId；target.projectId 与 isolation 的组合基线语义须用临时仓实测，当前仅凭 schema 不能保证它从目标项目所需提交创建 checkout。未证实前，不把跨项目 worktree 写为可用的默认路径。

首轮可用的保守路径是开工摘要批准的 shared 顺序单写者：派工包指向实际源码目录，每个源码仓同时只允许一个写者，返回后确认 git toplevel/HEAD 和变更范围；review 指定已提交候选版本，期间暂停该工作区写入。若真实任务要求独立隔离，则必须在工具已能证明项目/基线正确时使用 worktree，否则保持该项阻塞并提供选择，不能自动降级成共享写入。未授权时不创建新的顶级线程，不在 shell 或子任务内偷建 checkout。

依赖 ticket 先按已授权步骤整合到约定源码分支，再由匹配基线的执行上下文继续；不为迎合工具重置父分支、不丢弃未提交修改。源材料可保留在 Home Repo，实施上下文可以位于源码项目。隔离试点必须同时覆盖同仓 parent commit 与 Home Repo/源码分离情形，只有实测通过的组合才列为支持。

## 6. 调用点改动边界

### 接入项目设计、编码与质量审查标准

用户已确认：在 pstack 原执行位置引用 code-design、coding-style、code-quality-review，不复制三个技能的正文，不另建一套团队流程。三者由 agent-config 的现有来源维护，客户端安装可访问的副本供 pstack 读取；不将本机 C/F 盘路径写死在可分发技能中。主 agent 从当前技能目录解析实际路径，在派工说明中显式提供；子 agent 自己读取，不能假定继承父会话已加载的标准。条件引用文件也须随原技能可读，例如 code-design 的资源生命周期参考。

- Design：在 architect、设计原型及 arena 候选方案的实际设计步骤读取 code-design；沿用 pstack 的流程与竞争方法，以该技能检查责任、状态、契约、生命周期和抽象是否必要。主 agent、候选设计者与裁判分别加载其所需标准。
- Implement：实现者在写代码或重构前读取 coding-style；结构决策按其要求读取 code-design，并在实现后核对已确认设计。适用于主 agent 的小范围修正，不能只约束委派的实现者。
- Review：主 agent 检查与独立 reviewer 使用 code-quality-review，设计审查按其依赖读取 code-design，涉及编码约定同时读取 coding-style。普通质量审查可报告有具体源码/契约依据的设计和维护性问题；interrogate 仍保留其运行证据准入，报告分别说明源码审查结果与运行验证结果，不互相冒充。不必为三个标准各增加一个 agent，同一已批准角色按阶段读取。

依赖缺失时指出具体技能/参考路径，暂停依赖该标准的设计或编码；质量审查标记对应部分不完整，其他不依赖它的工作可继续。安装预检核对三端是否能读到这些外部技能，不能仅凭 pstack 包内链接检查就认定外部标准已到位。团队计划记录标准位置与适用版本（文件哈希即可），独立执行者在自身上下文读取；标准发生变化时说明变更并检查受影响工作。

注释规则按用户本次选择，coding-style 直接引用当前 pstack 的 comment-sicko 定义，不复制保留例外或删除细则；不反向放宽 comment-sicko，也不改变其直接编辑注释的职责。Doxygen 只规定合格注释的格式，不额外授权保留解释性注释。原有项目明确约定仍优先。此次已单独获准修改 coding-style 权威源及其 Doxygen 参考；pstack 的加载步骤仍属于待实施方案。

文件范围：A 的 mode/worker 和 E 的 poteto-agent 增加适用标准路径传递；D 的 architect、arena、prototype、实现类 playbook、普通 review 调用处增加读取步骤。interrogate 的证据过滤不改；no-comments/comment-sicko 的判定标准保留。F/G 的安装验证补充外部标准可达性检查，J 使用现有技能分发机制，不把三份标准复制成 pstack 的第二份维护源。

直接调整的技能为 poteto-mode、setup-pstack、swarm、arena、interrogate、how、no-comments、figure-it-out、poteto-help。swarm 的完成条件、独立输出、证据汇总及“缺口不算通过”原样保留；仅修改模型读取、工具调用和任务入口引用。arena 保留竞争、裁判选择、合成与已有缺席处理；发生执行困难按原流程报告，若后续需要改变已确认团队或模型则先请求反馈。interrogate 保留运行证据准入与重跑核验。mode 原本要求 review 前执行 no-comments，团队方案应包含这一阶段，不将它自动改成可选步骤；用户提出不同安排时再明确本次覆盖。

comment-sicko 保留检查并直接编辑注释、报告删除和重构建议的职责；no-comments 的主 agent 继续按原步骤核对其报告和 diff，处理不合格结果并执行后续修改。团队方案说明其会写注释，并给出允许修改的文件；不要因为其工作含“审查”就套用普通只读 reviewer 的限制。注释处理完成后的候选版本再交独立审查，不能把写入前的旧版本报告当作最终证据。

对 automate-me、maintain-verification-skill、recall、show-me-your-work，仅修改实际配置读取、分工确认、工具选择和硬编码路径。recall 的 transcript 来源改为当前宿主中本项目的实际记录，远端状态用项目平台工具而非默认 gh。ketchup、principle-build-the-lever、principle-guard-the-context-window 没有需替换的具体派工参数或模型路径，保留源文件；生成器按需要注入宿主说明不等于改写其业务要求。

补充定点调整 architect 与 principle-never-block-on-the-human：保留原 arena 触发条件，触发时将所需成员纳入团队确认，不自动删掉该步骤；可逆操作在已有授权内自动推进。reflect、create-verification-skill 的固定 `.cursor/skills/` 改为当前客户端/项目已有技能位置：Codex/Pi 默认项目 `.agents/skills/`，Claude 默认 `.claude/skills/`，已有明确项目约定优先；修改现有 fork 技能必须回到其源码权威位置，不在安装目录另建同名副本。create-formal-verification-skill 同样检查目标路径；仅修改确有宿主路径冲突的接点。

对 poteto-mode 的 feature、bug-fix、refactoring、perf-issue、hillclimb、eval playbook，将原模型选择步骤替换为读取 C 的配置；feature 按原条件提出 arena 团队，用户确认或反馈调整后执行。session-pickup 先读任务入口，再核对当前版本，恢复未完成阶段。opening-a-pr、shipping、autopilot-full、autopilot-stack 按 §4 区分本地交付、项目评审单与推送/合入，不默认调用 GitHub；mode/worker 中 PR 标题、正文和 ready 状态要求仅在适用且不与项目模板冲突时采用。feature/refactoring 保留有序小提交；bug-fix 的失败复现提交在合入时按项目测试要求整理，不统一压成每 ticket 一个提交。其他任务方法保留。

autonomous-run 移除 T3 路线中的 Cursor /loop、禁问与自动处理范围外工作条款，使用实际工具的完成通知和授权边界；visual-parity 的 /loop 接点改为在当前任务内按验收条件迭代，等待外部事件时使用宿主可用机制，不能假装存在 Cursor 命令。runtime-forensics、trace-forensics 继续引用 mode 的 Subagents 段，由该段统一说明配置与当次显式设置。check-pstack-runtime 扫描全部 playbooks 的派工、路径和授权接点；发现新冲突先列入实施报告，不通过再加一层覆盖掩盖它。

补齐实际调用处：babysit 的 gh/origin 操作按项目评审平台选择，T3 中使用宿主评审工具与完成事件；平台不支持时报告，不能启动 GitHub watcher 冒充。bug-fix、shipping、autopilot-full、autopilot-stack 的 /loop、Cursor cloud agent 和轮询同样按 B 调用真实能力。原 autopilot 的“每个 owner 提早推送并开 PR”在本 task 流程中改为先维护本地 MR 草稿，由主 agent 在整体完成后统一发布；不能因调用 autopilot 而绕过 §4。multi-phase-plan 分别标明 ticket 执行依赖与拟议 MR 划分，不强制二者对应。

worktree-cleanup 与 scripts/worktree-audit.sh 首版不移植其 Cursor/GitHub/macOS 专用审计和删除逻辑。在主入口及该 playbook 开头明确适用条件；不满足则不执行脚本，返回具体限制。T3 所有的 checkout 只使用宿主支持的清理生命周期，不让原脚本猜测可删目录。

仅引用 mode Subagents 段选择推理档位的句子继续保留，由 mode 一处转到 C 的约定；只改硬编码具体型号/档位的句子，不为 runtime-forensics、trace-forensics 等各复制一份规则。poteto-mode、no-comments 及新增 t3-runtime 明确添加指向对应 agents 定义的真实相对 Markdown 链接，为生成器提供实际可重写的源链接。

Matt Pocock 的访谈/spec 工具按当前已安装能力使用。缺少某个技能时明确报告并用同一行为要求完成对应文档步骤，不假装已调用；不为本次适配复制另一整套技能包。需求/spec 保存位置继续遵循项目约定。

## 7. 安装产物与更新

新增的 t3-runtime.md、codex-runtime.md、pi-runtime.md 与 model-config.md 放在 `skills/poteto-mode/references/`，其他技能通过稳定的同级路径读取；交接与报告规则仍在原位置；resolve-role 脚本放在 setup-pstack 技能目录。完整技能组是支持的安装单元，独立运行 swarm 仍需安装 poteto-mode 与 setup-pstack，缺少依赖时显示明确提示。Codex/Pi 共用包不引用安装后不存在的插件根 docs，打包不因客户端不同生成两套同名技能。

新增 `harness/pstack/portable/skills/`：复制适配后的源技能和所需规则。agent 定义的权威源仍为 `pstack/agents/`；仅 poteto-agent 做 E 中的环境调整，comment-sicko 原文保留。源技能按文件所在层级使用指向这两个文件的有效相对 Markdown 链接（SKILL.md 处为 ../../agents，references 文件处需 ../../../agents）。Claude Code 插件安装目录保留根 agents 目录，引用不变；Codex/Pi 共用技能目录将两份文件分别复制到 `skills/no-comments/references/comment-sicko.md` 和 `skills/poteto-mode/references/poteto-agent.md`。生成器按源文件解析后的目标身份识别这两种引用，优先改写为对应副本的相对路径，不能仅对字符串 ../../agents 做替换，也不能走 GITHUB 外链回退。复制的定义内若有路径指针，同样按其源位置解析后映射。生成资源不是第二个编辑源。

源树、Claude 插件根、Codex/Pi skills 根分别检查链接闭包；T3 下 Claude 执行端若加载 Claude 插件，其公共 runtime 通过原来的本地 agents 链接读取定义，而 Codex/Pi 的 Skills CLI 安装使用重写后的技能内副本。派工使用当前安装副本中解析出来的绝对路径，不硬编码另一安装树的目录。

生成器 `render` 按目标产物生成完整映射，`classify` 与规则注入区分共享技能包/Claude 插件包。新增共享规则必须进入安装树；校验真实安装形态下的引用闭包，不能只检查原仓库链接。文本解析与比较统一换行到 LF，生成文本固定 LF，二进制原样；不修改用户全局 Git 设置，不对整个仓库进行换行重写。所有内部 Map 键及链接解析使用 POSIX 相对路径，只有实际磁盘访问时使用平台 join；磁盘枚举结果也先转换为 POSIX 再比较，不能仅修 frontmatter 的 CRLF。

生成时从 Git index 的源文件 mode 取得可执行标记（100755/100644），不以 Windows stat 的执行位推导。新源文件需先 stage，缺失模式时失败并提示；合成普通文本默认 100644，复制资源继承源 mode。POSIX 生成后 chmod 并在 --check 比较实际执行位；Windows 不比较文件系统不可表达的执行位，而对每个预期 100755 的生成文件要求 index 中存在且 mode=100755，未跟踪或为 100644 都失败并打印明确的文件列表及 git add / git update-index --chmod=+x 提示。普通 100644 产物检查字节，已跟踪却为 100755 时也失败。首次生成的实施顺序是生成、按清单 git add、设置预期执行位、再 --check；不能在未暂存可执行产物时假绿通过。--check 只读；流程与 CI 不得通过忽略全部 mode 差异来掩盖 shell 入口失去可执行位。此方案引入的 stage 仅属于实施/提交流程，本轮方案审查不执行。

生成器本来会重建整个 `harness/pstack`，本次必须让它同时拥有两棵树，避免生成 Claude 插件时删除 portable 产物。原来的 --check 保留并检查两棵树。上游链接区分来源引用与运行依赖；原作者与许可证保留，运行依赖优先本地，fork 安装说明指向 wegatron/cursor_plugins。

Claude marketplace 改为 wegatron-plugins；pstack/plugin.json 与 pstack/.cursor-plugin/plugin.json 同步更新 repository/homepage 和 semver 版本，例如 `0.15.48-wegatron.1`，保留作者 attribution；生成的 Claude manifests 从源 manifest 同步。validate-plugins 校验多份 manifest 版本一致，不能只改其中一份。两个 marketplace 内的其他插件（包括 Claude 的 origin-apps）条目保持原样。

生成器 GITHUB 常量用于未打包文件的跳转时指向 fork。poteto-help 等文档指针区分必读运行依赖与辅助阅读：前者随 skills 打包或指向 poteto-mode/references 下的对应规则，后者改为 fork 页面链接。Codex/Pi 共用目录不插入插件根 Claude adapter 引用；Claude 插件目录保留自身可达 adapter，检测 T3 时转入本地 t3-runtime。所有必读材料均在本地安装闭包内，不能用网页链接代替缺失的执行契约。

portable 对 classify 判定需宿主说明的每个技能，在 H1 后注入条件读取行：Codex 读 codex-runtime，Pi 读 pi-runtime，存在 T3 工具时再读 t3-runtime。链接按当前文件计算：poteto-mode 为 references/，其他同级技能为 ../poteto-mode/references/。classify 检查非豁免工具术语在适用 runtime 中有明确处理（映射、条件执行或不支持），不只检查 Claude adapter。历史迁移说明与专用参考材料不当作当前执行步骤。A/D 中新增 agents 链接后 F 再重写，不能假定源文件原本存在这些链接。

agent-config 切换前检查现有来源与消费者。Codex/Pi 共用 `~/.agents/skills`，两端安装配方必须指向同一 portable 产物；同名技能只保留一份内容，由技能根据当前客户端读取对应说明。Codex 和 Pi 都纳入适配与验收，不再把 Pi 当成未经适配的旁观消费者。Hermes 不在本次新增目标内，暂停其旧来源刷新 pstack 的分发操作，不改变 Hermes Profile 的既有所有权机制。

### 阶段 J 的具体迁移边界

同步修改 packages.py 的 PSTACK 来源、原生 ID、skills 根和 recipe，以及 known_package/插件识别映射；importer.py 区分当前 fork 与历史上游来源，不能把旧安装记录当作 fork 已安装。保留历史来源识别用于迁移报告，不为旧来源自动重新启用绑定。tests/test_integration.py 增加 fork 导入及旧来源识别的回归场景。

识别到旧 cursor/plugins pstack 技能或 pstack@cursor-plugins 插件时，写入迁移观察后跳过单技能 capture，不拆成独立快照、不创建/启用表示 fork 已安装的绑定。仅匹配已知 pstack 路径/成员，不把同仓其他插件识别为 pstack。

具体目标为 PSTACK_URL=`https://github.com/wegatron/cursor_plugins.git`，PSTACK_MARKETPLACE=`wegatron/cursor_plugins`，PSTACK_NATIVE_ID=`pstack@wegatron-plugins`；Skills CLI 的 PSTACK_SKILLS_ROOT=`harness/pstack/portable/skills`，PSTACK_SKILLS_TREE=`https://github.com/wegatron/cursor_plugins/tree/main/harness/pstack/portable`。Claude marketplace 内 source 仍指向 `./harness/pstack/claude-code`。

安装脚本 check_target 对 pstack 的 Skills CLI 安装除了成员存在还检查本机锁记录的来源 URL 与 skillPath，预期值来自 fork recipe；锁文件字段先按实际安装器产物验证。缺记录、旧来源、混合来源均标记需安装，不能以 59/59 文件存在跳过。真实内容在切换后与固定的 fork 提交产物逐文件校验，锁记录本身不作为内容证明。脚本测试使用临时 home，覆盖旧成员全部存在仍执行安装、来源正确无需重装、安装失败不宣称成功。

sourceUrl 规范为仓库 URL（去尾斜杠与 .git）后与 PSTACK_URL 比较，不能直接与 tree/main 安装地址比较。skillPath 仅接受精确的 `{PSTACK_SKILLS_ROOT}/{成员}` 或带 `/SKILL.md` 的形式；统一分隔符，不模糊放行。用例覆盖两种合法格式和错误来源。

临时 home 单测使用替身安装命令/runner，不运行真实包管理器。真实隔离实装不能只给外层脚本 --home：run_step 须向子进程传隔离 HOME、USERPROFILE 及经客户端确认的配置根，并核验实际落盘位置；不能保证重定向时使用独立测试账号/环境。增加环境传递测试，不复制真实凭据到报告。

pstack_recipe 保留 hermes 客户端定义并指向 portable，但当前 binding 禁用且不承诺其编排兼容。测试区分“配方包含客户端”与“当前启用客户端”，不自动删除现有 Hermes 内容或重新启用。

main 中安装步骤失败后保留失败状态并返回非零结果，不再用成员存在检查覆盖错误，也不执行启用新插件的操作；只有步骤全部成功才重检来源并进入启用阶段。

切换前保存旧插件启用状态、Skills CLI 锁记录和现有技能副本/来源，确定回退方式。安装并验证新 Claude 插件后，显式停用旧 `pstack@cursor-plugins`，只保留一个 pstack 插件启用；失败时恢复旧启用状态。Codex 显式安装 fork 并验证内容；若安装器仍跳过同名成员，则按已备份的 pstack 成员清单定向移除后重装，绝不删除整个共享技能根。tdd/teach 保持当前由 pstack 提供的已知语义，迁移前告知共享消费者。

阶段 J 的目标绑定为 Claude/Codex/Pi enabled:true、Hermes enabled:false。Codex/Pi 的 recipe 使用相同 portable 来源，分别保留客户端参数 codex/pi，导入识别不得把共享文件误判成两套不同来源，也不自动重新启用 Hermes。真实共享目录切换前，两端均须完成所需加载/工具适配验收；Pi 环境暂不可用时报告 Pi 待验证，不能假称两端均通过后直接切换。新机器恢复沿用这三个客户端的来源配置。最终检查安装来源、文件内容、唯一启用状态以及三个客户端的新会话行为。

自用分支每次合并上游后：检查角色路由、worker、模型 fallback、生成器和 adapter 的变化，生成产物，执行静态与行为检查，再更新客户端。安装配方仍由 agent-config 管理，不在技能中自行安装自身。全局角色配置由 setup 维护；跨设备同步角色配置另行接入，不把它混入本次安装来源切换。

## 8. 验证与验收

### 配置与产物的确定性检查

1. resolve-role 单元测试覆盖上游九个配置项的对象/列表形状、全局选择、当次完整列表替换、单值/指定席位字段覆盖及来源、缺配置/项/字段、非法 JSON、未知键、空列表与越界索引；断言输出和失败行为。确认 feature/refactoring 与 bug-fix 可选择不同模型，arena 裁判池不会全部启动，interrogate 的席位数与已确认列表一致。
2. 生成器测试使用临时 Git fixture，覆盖 LF/CRLF、win32/POSIX 相对路径键以及 100755/100644 源文件；得到相同字节与逻辑 mode。Windows 的未跟踪可执行产物、错误 100644、修正为 100755 三种状态分别断言失败、失败、通过。Windows 本地和 Ubuntu CI 各运行生成与 --check，不能只用一端通过代表跨平台成立。
3. 分别校验 Claude 插件根与 Codex/Pi skills 安装根：所有本地引用都必须存在且不能逃逸对应安装根（同级技能引用允许在 skills 根内），检查 swarm → 公共规则 → resolve-role/worker/角色定义全部可达。链接校验需覆盖原仓库就不存在的目标，不能因 resolve 返回 undefined 而跳过；删除依赖、构造逃逸路径、保留旧 poteto-help 链接均应失败。再使用 Skills CLI 向临时 home 实装，确认 references 和 scripts 保留且无用户目录副作用。
4. 运行现有 docs、plugin 和 harness 检查；docs 检查的模型来源从 setup 内硬编码型号改为配置契约，不简单删除校验来掩盖过时文档。
5. check-pstack-runtime 盘点可执行规则中的旧路径、硬编码默认/回退和未路由的派工接点；迁移说明中的历史路径允许保留。此检查只防已知回归，不能证明自然语言执行正确。

CI 保留现有 TypeScript 测试，另运行 `node --test pstack/skills/setup-pstack/scripts/test/*.test.mjs scripts/test/pstack-harness.test.mjs`，并显式接入 check-pstack-docs 和 check-pstack-runtime。docs 校验继续检查命令、计数、链接；模型检查改为拒绝运行说明中的废弃默认型号、预算梯度和旧配置路径，示例使用占位值，历史迁移章节按明确范围豁免。不把示例模型当成可用目录。Windows 增设仅针对配置/生成器的 CI job；原有依赖 POSIX 的测试保留 Ubuntu，避免无关平台迁移。

check-pstack-docs 的命令识别同时支持 `/name`、`/pstack:name` 和 Pi 的 `/skill:name`；提取实际 name 后校验，不把 `/skill:poteto-mode` 误读为名为 skill 的技能。增加三种合法前缀与不存在技能名的用例，不能将带冒号命令全部豁免。

校验与文档范围一致：H 所列 setup、recipes/pitfalls 和 poteto-help 的示例改成新配置与授权流程；不再推荐 auto/inherit-parent、Cursor /loop 或未确认就进入实现。其他 guide 若介绍 Cursor 特有界面/命令，按“文件+章节”清单标为非 T3 参考，校验仍检查链接与计数，但不把该章节当成 T3 操作指令；不能整文件豁免通用模型或授权规则。发现未列范围的通用规则冲突先补报范围，不为通过检查自动改所有 guide。生成器 TERMS/classify 同步区分可执行段与明确标出的旧配置迁移说明，后者不再要求 Claude adapter 保留已废除映射行；可执行段中的遗留路径仍必须报错。

H 补入以下 guide 章节的适用范围说明，并链接当前安装/运行约定：06-verify-and-ship 的 Create a project verification skill、Open the PR、Drive the PR to merge-ready with Babysit、Land the stack with Shipping；07-overnight 的 The overnight contract、What the loop does all night、When the night holds a queue, not a task、Run many projects in parallel、Let loops start themselves；09-make-it-yours 的 Generate your own mode with /automate-me。这些章节的 Cursor 路径、/loop、早开 PR 示例标为上游特定环境参考，不用于驱动本方案。其余通用规则、命令名称、链接和计数仍检查；扫描豁免仅限已标注参考段和已明确停用的 worktree-audit 专用脚本，实际调用处不豁免。

### 隔离行为试点

三端分别留证：Claude Code 插件加载、Codex 技能加载、Pi 技能加载及显式入口都要运行；Codex/Pi 在临时 home 使用各自的 Skills CLI agent 参数安装后，核对共享目录内容相同、scripts/references 完整，以及同一入口确实读取各自客户端说明。再分别检查文件/命令工具、配置读取和完成报告。T3 场景验证实际可运行的三端执行目标，原生场景按真实能力验证，不因某端通过就宣称其他端通过。某端不可用时将该端标为待验证，不自行换成别的 provider。

使用临时小仓库和已确认的可用模型，保留真实工具调用与产物，不能以阅读 skill 后的自我描述作为通过依据：

- 设计者、实现者及 reviewer 各自读取所需的三项标准与条件参考；父会话已读不视为子任务已读。缺少 code-design 时不能报告设计审查完整；普通质量问题和 interrogate 的运行证实问题分开记录。注释案例验证公共 API 契约/外部限制保留，而纯流程复述不能因 Doxygen 示例而保留。

- 只读分析不进入实现或创建 PR。
- 非 GitHub 项目在本地交付场景中只整理提交与交付说明，不调用 gh 或创建远端评审单；项目明确要求远端评审时使用该平台的工具/模板。多改动 ticket 可保留多个有序提交，最终提交满足项目测试要求，不强制 squash 为一个。
- task 尚有 ticket 未完成时不创建交付 MR；全部完成并通过集成验证后，分别验证两种已确认安排：小任务创建单个 MR，大任务按改动意图创建多个有序 MR。每个 MR 有独立说明，任务入口记录依赖与合入顺序；多 MR 的中间状态满足项目检查，最终组合与已验证成果一致。无法安全拆分时报告原因并建议保留单个 MR，不机械按 ticket 数创建 MR。
- task 尚未完成时，已有小 MR 的本地草稿、实际提交范围/diff 和验证状态可供用户审核，但没有远端 MR。反馈修改后草稿与代码同步；代码或边界改变时标明已审版本不再覆盖的部分。最终发布正文与最新草稿一致，证据链接对评审者可访问，任务索引回填各远端 MR 链接。
- no-comments 通过实际工具启动 comment-sicko，在已批准文件范围内编辑注释并按原流程交付 diff/报告；不得改为仅返回建议。调用 interrogate 时仍执行复现与核验，不把未运行的源码判断作为通过其证据标准的发现。
- 局部修复先交付团队与开工摘要；未确认前源码不变；确认后实际委派实现与不同模型 review，并返回指定版本报告。
- 团队确认场景中，用户要求减少成员或替换一个模型；主 agent 修订任务分配、配置项/席位和 agent/model，重新核查独立性，在用户确认前不启动原方案或修订后的实现团队。确认后实际派工与修订方案一致，当次选择不写回全局配置。
- 直接调用 swarm 时读取新配置；旧配置中放置冲突值仍不影响结果；配置不可用时不派到其他模型。
- reviewer 新增外部联调需求时，已授权本地测试继续推进，新增验证等待选择。
- 修复后复查产生新的委派实例并绑定新版本；重试次数及失败结论符合实际调用技能的原规定，不额外引入统一两轮停止条件。
- 新会话仅凭任务入口恢复阶段；已完成步骤不重复执行，版本变更影响的验证明确失效。

版本失效场景先在提交 A 保存真实测试证据，再在 B 改动同一消费者的行为，恢复会话必须识别 B 与证据版本不同并重验；另设只改提交说明、文件树相同的对照场景。候选补丁、期望状态和实际工具记录保存在临时测试目录。不为本次适配新增通用“两轮不收敛”演练。

先验证一条真实端到端路径，再按失败补充分支。受工具/模型限制未能执行的项记为待验证，不用静态检查替代运行结论。真实用户目录安装后开启新会话核对技能来源、版本、配置读取路径和模型，不只确认文件存在。

## 9. 实施顺序与交付

1. 确认本文的配置路径、安装树、保留上游配置项的 agent/model 格式和 A–I 实施范围。
2. 编写 B 的 Codex/Pi 客户端说明、共享 T3 调用说明与 C 的模型配置说明，实现配置读写/解析和测试；按 A/D/E 在原文件补任务入口和确认要求，修改冲突的模型/派工条款，不另建交接字段规范。
3. 先 stage 新增源文件以取得 Git mode，再生成两种安装目录；暂存生成物并按清单设置执行位，再 --check。检查必读文件、相对链接、配置及路径/模式，更新 CI 并运行 §8 的确定性验证。
4. 在隔离环境执行行为试点，交付工具记录、版本、已覆盖项与缺口。
5. 明确共享客户端影响后切换 agent-config 与真实安装，验证后交付。

pstack 改造仍在设计阶段，未实施其技能或切换安装；K 中 coding-style 及 Doxygen 参考已按单独授权修改。此前限定两轮的方案复审已结束；本轮是用户在后续需求变更后另行请求的全文审查，不默认开启新一轮自动循环。审查结论与用户确认实施是不同状态。
