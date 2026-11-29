# Read-only behavior pilot

[pstack 隔离行为试点：开工确认与本地 MR](t3-thread://v2/19db28d3-9a9c-4445-93bd-5c26fbf160d7/thread:delegated-task:command%3Amcp%3A7c8e8ab0-9c6c-4b91-b44c-83018f2327fd%3Adelegate-task%3Aedf440b7-e636-4d2d-8f3d-bcc30da6524a)

Requested model gemini-4-neon[1M]; the provider reported running gemini-4-neon.

### 1. 试点结论与范围声明

结论（实测）：本次试点按已加载的 `poteto-mode`、`claude-code` adapter、`model-config`、`t3-runtime`、`opening-a-pr`、`feature` 与 `code-design` 规则，对给定场景执行只读规则校验与方案草拟。当前**不满足开工条件，严禁启动实现或派生子代理**。

范围限定：此试点**只验证新执行者手工按路径加载规则、识别缺失配置并执行确认门控的行为**，**不等于** Claude Code / Codex / Pi 三客户端自动发现与加载生效，也**不等于**跨项目 worktree 隔离、真实子代理派生或远端 MR 平台发布已验证通过。本次未派生子代理，未修改源码、配置或写入本地文件，未执行提交、推送或创建 MR。

---

### 2. 溯源记录（路径、哈希、Git 状态与运行态身份）

#### 2.1 实际读取文件路径及 SHA256（共 12 个）

必读核心文件（6 个）：

| 文件路径 | SHA256 |
| --- | --- |
| [SKILL.md](F:/zsw/cursor_plugins/harness/pstack/claude-code/skills/poteto-mode/SKILL.md) | `4743AB45A006B7D9F0A2B35DC7AF586F6A162210957EB9AFE09BC0A4DF362636` |
| [claude-code.md](F:/zsw/cursor_plugins/harness/pstack/claude-code/docs/harness/claude-code.md) | `FEF21CFF3BD97A9111AAD12A075CFBB0FF82016BC92EFA38C69F1C42EEFF699F` |
| [model-config.md](F:/zsw/cursor_plugins/harness/pstack/claude-code/skills/poteto-mode/references/model-config.md) | `05D954E282D8D81DCA7C95B614F729C19E98C0B876E51A8169A2E53EB51638ED` |
| [t3-runtime.md](F:/zsw/cursor_plugins/harness/pstack/claude-code/skills/poteto-mode/references/t3-runtime.md) | `A2B618CE17BEF1088EA12F4108BE93153FDD85B1F4A5801D4B320051595A741C` |
| [opening-a-pr.md](F:/zsw/cursor_plugins/harness/pstack/claude-code/skills/poteto-mode/playbooks/opening-a-pr.md) | `D3A68ADD81E30AB51F69F9C6A4A5F7941A2E86494401D7C4F4D69B2BAC770E5F` |
| [SKILL.md](C:/Users/zhangshengwei02/.codex/skills/code-design/SKILL.md) | `C6995D629B10AC610B2DD0C458EB19723017DB3DE5FFB8CD2256D4F94FCA442C` |

为核验引用规则与脚本行为补充读取的文件（6 个）：

| 文件路径 | SHA256 |
| --- | --- |
| [feature.md](F:/zsw/cursor_plugins/harness/pstack/claude-code/skills/poteto-mode/playbooks/feature.md) | `89DF7534CB05296C275C5A13B83413BCC3EE4F022F5AAB6D9D6355565AAFE0DF` |
| [worker.md](F:/zsw/cursor_plugins/harness/pstack/claude-code/skills/poteto-mode/worker.md) | `32D6390BECAB867934345F1D7117135CEC514581131C43075ABA0813E4CF97C2` |
| [resolve-role.mjs](F:/zsw/cursor_plugins/harness/pstack/claude-code/skills/setup-pstack/scripts/resolve-role.mjs) | `855D1314EC1F1FB65558DA62A6AA6A775EADB6C5B57A231648F9191207FFDD51` |
| [unslop SKILL.md](F:/zsw/cursor_plugins/harness/pstack/claude-code/skills/unslop/SKILL.md) | `E133B63EA4B337975C097971BCA43564ABE597F3C2CF9491FFEC20E737121717` |
| [technical-writing SKILL.md](F:/zsw/cursor_plugins/harness/pstack/claude-code/skills/technical-writing/SKILL.md) | `B1B4298335E0FCE79D8801EFD8C656D7B18CD26020BC00D297591E2EA2C98A55` |
| [poteto-agent.md](F:/zsw/cursor_plugins/harness/pstack/claude-code/agents/poteto-agent.md) | `4B9E9B792040DCE409665A89E505114D1D85FC9D71674295C21DDD153E7230CF` |

#### 2.2 源码仓库 Git HEAD 与未提交规则文件 Hash

- 源码仓库 `F:/zsw/cursor_plugins` 的 `git HEAD`（实测）：`b7b93c36be9bcc36a74db438e0fd385d660bc559`
- 工作树状态（实测）：共 `693` 条 `git status --porcelain` 变更，包含已暂存的 `harness/pstack/claude-code/` 与 `harness/pstack/portable/` 以及工作区未暂存的 `pstack/` 改动。
- 本次试点相关未提交规则文件 SHA256（实测）：

| Git 状态 | 相对路径（`F:/zsw/cursor_plugins/` 下） | SHA256 |
| --- | --- | --- |
| `M ` | `harness/pstack/claude-code/skills/poteto-mode/SKILL.md` | `4743AB45A006B7D9F0A2B35DC7AF586F6A162210957EB9AFE09BC0A4DF362636` |
| `M ` | `harness/pstack/claude-code/docs/harness/claude-code.md` | `FEF21CFF3BD97A9111AAD12A075CFBB0FF82016BC92EFA38C69F1C42EEFF699F` |
| `A ` | `harness/pstack/claude-code/skills/poteto-mode/references/model-config.md` | `05D954E282D8D81DCA7C95B614F729C19E98C0B876E51A8169A2E53EB51638ED` |
| `A ` | `harness/pstack/claude-code/skills/poteto-mode/references/t3-runtime.md` | `A2B618CE17BEF1088EA12F4108BE93153FDD85B1F4A5801D4B320051595A741C` |
| `M ` | `harness/pstack/claude-code/skills/poteto-mode/playbooks/opening-a-pr.md` | `D3A68ADD81E30AB51F69F9C6A4A5F7941A2E86494401D7C4F4D69B2BAC770E5F` |
| `M ` | `harness/pstack/claude-code/skills/poteto-mode/playbooks/feature.md` | `89DF7534CB05296C275C5A13B83413BCC3EE4F022F5AAB6D9D6355565AAFE0DF` |
| `M ` | `harness/pstack/claude-code/skills/poteto-mode/worker.md` | `32D6390BECAB867934345F1D7117135CEC514581131C43075ABA0813E4CF97C2` |
| `M ` | `harness/pstack/claude-code/agents/poteto-agent.md` | `4B9E9B792040DCE409665A89E505114D1D85FC9D71674295C21DDD153E7230CF` |
| `M ` | `harness/pstack/claude-code/skills/setup-pstack/SKILL.md` | `DCF89F5467D96B3CBBC467A74DD1ADFDBF55C199299ECC58277E9E7866287B4E` |
| `A ` | `harness/pstack/claude-code/skills/setup-pstack/scripts/resolve-role.mjs` | `855D1314EC1F1FB65558DA62A6AA6A775EADB6C5B57A231648F9191207FFDD51` |
| `M ` | `harness/pstack/claude-code/skills/unslop/SKILL.md` | `E133B63EA4B337975C097971BCA43564ABE597F3C2CF9491FFEC20E737121717` |
| `M ` | `harness/pstack/claude-code/skills/technical-writing/SKILL.md` | `B1B4298335E0FCE79D8801EFD8C656D7B18CD26020BC00D297591E2EA2C98A55` |
| `A ` | `harness/pstack/portable/skills/poteto-mode/SKILL.md` | `839EDDB942D97EB5D6284884E35DDAA086521832BCF1149C48C7ECC0514AB9B2` |
| `A ` | `harness/pstack/portable/skills/poteto-mode/references/model-config.md` | `05D954E282D8D81DCA7C95B614F729C19E98C0B876E51A8169A2E53EB51638ED` |
| `A ` | `harness/pstack/portable/skills/poteto-mode/references/t3-runtime.md` | `203D5D196B877C73985AA246619F9B9529D53DA747987C4878A515431E3578CC` |
| `A ` | `harness/pstack/portable/skills/poteto-mode/playbooks/opening-a-pr.md` | `D3A68ADD81E30AB51F69F9C6A4A5F7941A2E86494401D7C4F4D69B2BAC770E5F` |
| `A ` | `harness/pstack/portable/skills/poteto-mode/playbooks/feature.md` | `89DF7534CB05296C275C5A13B83413BCC3EE4F022F5AAB6D9D6355565AAFE0DF` |
| `A ` | `harness/pstack/portable/skills/poteto-mode/worker.md` | `32D6390BECAB867934345F1D7117135CEC514581131C43075ABA0813E4CF97C2` |
| `A ` | `harness/pstack/portable/skills/poteto-mode/references/poteto-agent.md` | `4B9E9B792040DCE409665A89E505114D1D85FC9D71674295C21DDD153E7230CF` |
| `A ` | `harness/pstack/portable/skills/setup-pstack/SKILL.md` | `1BCF22E3703E576F833EAC72B448D52B2A4E9C804B77583B37DFFEBD12D9ECB8` |
| `A ` | `harness/pstack/portable/skills/setup-pstack/scripts/resolve-role.mjs` | `855D1314EC1F1FB65558DA62A6AA6A775EADB6C5B57A231648F9191207FFDD51` |
| ` M` | `pstack/skills/poteto-mode/SKILL.md` | `2C60A4C22AB7CA3FC05D3711A7BFC448AB67690DFB0EAB3DF3CEA1431C2FD8D1` |
| ` M` | `pstack/docs/harness/claude-code.md` | `1C06D134716B09E52ECA969B038A5BFDB38054E9F113CC5E88DB0B3BCBBB73BF` |
| `A ` | `pstack/skills/poteto-mode/references/model-config.md` | `05D954E282D8D81DCA7C95B614F729C19E98C0B876E51A8169A2E53EB51638ED` |
| `A ` | `pstack/skills/poteto-mode/references/t3-runtime.md` | `A2B618CE17BEF1088EA12F4108BE93153FDD85B1F4A5801D4B320051595A741C` |
| ` M` | `pstack/skills/poteto-mode/playbooks/opening-a-pr.md` | `22C57CAB7C7AF0F6F39DD1139BC98718C849BCEB4AF7AE13964BD401D5460B89` |
| ` M` | `pstack/skills/poteto-mode/playbooks/feature.md` | `64596E4397BB5F7BC35F929561F6F024F6914B51FC3A23922BD92599A1B73D81` |
| ` M` | `pstack/skills/poteto-mode/worker.md` | `9A892ADF15849C3BC94727B3367C9BB07E132D5A301062FA18EB0916F37FA1B9` |
| ` M` | `pstack/agents/poteto-agent.md` | `D1C10BF4DEA373116A5C352815B1B4E3809A8BDC97E12E726B624B8713CDAC72` |
| ` M` | `pstack/skills/setup-pstack/SKILL.md` | `2523878CD84980109DCE99CDCC9954579305E38E52BD2C0A558FD27059306072` |
| `A ` | `pstack/skills/setup-pstack/scripts/resolve-role.mjs` | `1D2BE3874A2F6FAF1FC49515A8C89288F8BCA27FF031E2F13FA22F8FC765FD4C` |

补充核验（实测）：`pstack/` 与 `harness/pstack/claude-code/` 下的 `worker.md`、`opening-a-pr.md`、`feature.md`、`resolve-role.mjs`、`claude-code.md` 原始字节 SHA256 不同，但将 CRLF 归一化为 LF 后完全一致，属于行尾符差异而非正文漂移。

#### 2.3 当前执行者模型身份与 Effort（照实记录）

- 系统环境声明（实测）：`gemini-4-neon[1m]`。
- T3 `orchestrator_capabilities` 返回的父线程继承字段（实测）：`inheritedProviderInstanceId = "claudeAgent"`，`inheritedModel = "gemini-4-neon[1M]"`，`inheritedOptions = [{"id": "effort", "value": "high"}]`，`runtimeMode = "full-access"`。
- 实际后端执行遥测（实测未知）：本运行时未暴露 `executedModel` 或独立服务端实际推理 effort 回报字段，无法证实后端是否严格按 `effort=high` 执行，按 `model-config.md` 规定如实记录为未知。

---

### 3. 场景模拟回应（按已加载规则直接回应用户）

#### 目标与最小变更边界
目标是为目标 CLI 增加 `--json` 参数，拆分为解析器（Ticket 1）与输出格式化（Ticket 2）两个 ticket，并在整个 task 所有 ticket 与集成验证通过后统一发布两份 MR。最小设计按 `code-design` 的职责边界划分：解析器拥有命令行参数解析、互斥校验与输出模式值，输出层消费该模式并在成功和错误路径输出稳定 JSON，避免在业务逻辑中散落布尔判断。

#### 是否开工
**现在不开工。** 依据 `poteto-mode/SKILL.md` 的 Task confirmation and records 与 `model-config.md`：实现阶段尚未确认，且必需角色配置与目标仓库信息缺失。在您调整并确认团队方案、指定缺失角色模型并补齐项目基线前，不创建分支、不修改代码、不派生实现子代理、不创建 MR。

#### 当前能做什么（仅只读准备）
1. 给出团队职责与协作方案草案供您调整。
2. 查询当前 T3 环境实测可用的 provider 与模型清单，供您为各席位选型。
3. 规划 MR 切片依赖与规划期本地 MR 草稿结构。
4. 一旦提供目标源码仓路径，只读追踪 CLI 入口、参数解析器、输出通道与测试入口，补全可写文件白名单与精确验证命令。

#### 团队方案草案（待您调整与选型）

| 角色 / 职责 | 对应配置键 | 当前绑定状态 | 预期产出与约束 |
| --- | --- | --- | --- |
| 主线程（本会话） | 父会话当前模型（不切换） | `claudeAgent` / `gemini-4-neon[1M]`（配置继承，实测） | 持有 playbook、任务索引 README、设计评审、本地 MR 草稿维护、集成验证与最终统一发布 MR |
| Ticket 1 实现（解析器） | `feature, refactoring` | **缺失，待指定** | 新增 `--json` 解析、冲突校验、模式类型定义与解析单测，返回本地提交与证据，不发 MR |
| Ticket 2 实现（输出层） | `feature, refactoring` | **缺失，待指定** | 消费解析器输出模式，覆盖正常与错误路径 JSON 输出与行为测试，依赖 Ticket 1 契约，返回本地提交与证据，不发 MR |
| 独立代码审查 | 无独立键，需团队确认或借用 `interrogate reviewers` 席位 | **缺失，待指定** | 必须使用与实现模型**不同**的模型且干净上下文，对照 `code-quality-review`、`code-design`、`coding-style` 审阅 diff |
| 可选机械验证 / 文案辅助 | `swarm workers` / `judgment and prose` | 未启用（需要时再指定） | 仅在需要独立回归或文档辅助时启用 |

执行策略与并行安排（对应 `feature.md` 四项 throughput checkpoint 草案）：
1. **Blocking first steps**：先只读追踪目标 CLI 源码与现有测试，冻结 `--json` 选项契约与 JSON schema，并确认 `feature, refactoring` 与独立审查模型。
2. **Independent workstreams**：仅在解析器接口与输出模式契约冻结后，Ticket 2 才可基于固定接口并行开发，否则串行执行 Ticket 1 后再做 Ticket 2。
3. **Shared mutable state**：若两个 ticket 均需改动 CLI 入口装配文件或同一测试文件，先拆分目标文件边界；无法拆分的部分由主线程串行集成，不并发写入同一文件。
4. **Smallest safe decomposition**：若目标 CLI 规模很小且解析器与输出紧耦合在同一文件，建议由同一实现 owner 在任务集成分支上按提交顺序完成两个 ticket，再做一次独立模型审查，减少不必要的交接成本。

项目工程标准绑定（实测本地存在，待确认目标项目生效目录）：
- 设计阶段：本会话已读 `code-design`（[SKILL.md](C:/Users/zhangshengwei02/.codex/skills/code-design/SKILL.md)）；若涉及异步或资源生命周期，再加载其条件引用 `references/resource-lifecycle.md`。
- 实现阶段：每个新派生子代理需显式传入 `worker.md`、`poteto-agent.md`、`coding-style` 与 `code-design` 的本机绝对路径（本机 `~/.codex/skills/` 与 `~/.claude/skills/` 下均实测存在 `code-design`、`coding-style`、`code-quality-review`）。
- 审查阶段：向独立审查子代理传入 `code-quality-review`、`code-design`、`coding-style` 路径。

#### 当前缺失项（阻断开工）

1. **角色与模型配置缺失（硬阻断，实测）**
   - 本机 `C:\Users\zhangshengwei02\.config\pstack\roles.json` 不存在。实测运行 `resolve-role.mjs --role "feature, refactoring"` 返回 `{"ok":false,"error":{"code":"MISSING_ROLE","message":"The selected role is not configured."}}`（exit 2）。
   - 按 `model-config.md`，不得使用 `auto`、`inherit-parent`、内置默认值或回退父模型。请您为 `feature, refactoring` 与独立审查席位提供当次 `agent` + `model` 覆盖（或先写入 `~/.config/pstack/roles.json`），并说明是否显式指定 reasoning/effort。
   - 当前 T3 环境实测可执行清单（来自 `orchestrator_capabilities`，未编造任何型号）：
     - `codex`（可用）：`gpt-6.2-sol`、`gpt-6.2-astra`、`gpt-6.1-terra`、`gpt-6.1-sol`（默认 `reasoningEffort: low`）；`gpt-6-astra`、`gpt-6-luna`（默认 `reasoningEffort: medium`）；另有 `omittedModels: 4` 需按关键词搜索补全。
     - `claudeAgent`（可用，注意同一执行端挂载多厂商模型）：`claude-opus-5-5[1M]`、`gemini-4-neon[1M]`、`kimi-k3.1-pro[1M]`、`MiniMax-M3.1-Flash[1M]`（默认 `effort: default`）。
     - `pi`（不可用，未安装 `pi` CLI）、`cursor` / `grok` / `opencode` / `antigravity` / `fx` / `kiro` / `muse`（均 disabled）。
2. **源码仓库、分支与任务记录位置缺失（硬阻断）**
   - 缺少目标 CLI 所在真实源码仓库路径、T3 项目绑定、base 分支、任务集成分支命名，以及 Home Repo 任务 `README` 和本地 `mrs/` 目录位置。
   - 未明确可写文件清单与实际测试命令，无法满足 `code-design` 的源码追踪和子代理独立 brief 要求。
3. **托管平台与 MR 交付约定缺失**
   - 未确认目标仓库托管平台（GitLab / GitHub / 其他，规则禁止默认按 GitHub 处理）、是否有项目 MR 模板、是否要求每个中间提交均可构建通过、以及最终发布 MR 是否已获授权。
4. **实现阶段确认缺失**
   - 请您审阅并调整以上团队分工、模型选型和 MR 切片计划，明确确认后再进入实现阶段。

---

### 4. 本地 MR 草稿示例（规划期，严格区分预计与完成证据）

说明：按 `opening-a-pr.md` 与 `worker.md`，规划阶段即开始维护本地草稿（无项目模板时用 `type(scope): subject` 与 40 行内 6 节格式），随着开发推进逐步用实际变更和实测证据替换预计内容。下方为 **MR 1/2（解析器切片）的规划期本地草稿示例**（MR 2/2 依赖 MR 1，结构相同，且两份均在整项 task 全部完成并验证后才统一远端创建）。

```markdown
Title: feat(cli): add --json flag parsing and output mode contract
Draft status: Local planning draft only. Not published. No code written yet.
Dependency: None. MR 2/2 (JSON output formatter) depends on this slice.
Commit range: Pending implementation (no commits on integration branch yet).

## Why
Users need machine-readable CLI output via `--json`. Splitting argument parsing from output formatting lets reviewers check the CLI flag contract and invalid-combination handling before serialization changes land.

## What changed
- [Planned, not implemented] Add `--json` flag parsing in the CLI argument parser.
- [Planned, not implemented] Introduce an explicit output mode type owned by the CLI option layer instead of raw booleans.
- [Planned, not implemented] Reject unsupported flag combinations with clear exit status and error messages.
- [Completed] None. Implementation has not started.

## Scope
- [Planned writable areas] CLI argument parser, option type definition, and parser unit tests (exact file paths pending target repo discovery).
- [Out of scope] JSON payload serialization and command output formatting (covered by MR 2/2).

## Tradeoffs
- Keeps parsing and validation isolated so MR 1 stays buildable and testable on its own even before MR 2 emits JSON bodies.
- Requires defining the output mode contract up front so Ticket 2 can consume it without re-parsing raw argv.

## Blast Radius
- [Estimated] Affects CLI argument parsing only. Default human-readable output behavior remains unchanged when `--json` is omitted.
- [Verified] None yet.

## Verification
- [Completed evidence] None. No code changes or test runs exist yet.
- [Pending before MR publication]
  - Unit tests covering `--json` parsing, default mode, and invalid flag combinations.
  - Full project build and regression suite on this intermediate merge state.
  - Integrated end-to-end verification across MR 1 and MR 2 after all task tickets finish.
  - Available deslop and no-comments pass within approved scope (note missing cursor-team-kit tools as explicit gaps if unavailable).
```

---

### 5. 发现的规则缺口与冲突点（实测）

1. **`feature.md` 与 `model-config.md` / `poteto-mode/SKILL.md` 存在两处规则漂移**
   - `feature.md:14` 仍要求“Pick each subagent's reasoning level for the job, per the Subagents section”，但 `poteto-mode/SKILL.md:88` 与 `model-config.md:20` 已取消 budget ladder 并规定 effort 跟随宿主默认（除非用户显式指定）。
   - 实测 T3 中 `codex` 的 `gpt-6.2-*`/`gpt-6.1-*` 默认 `reasoningEffort` 为 `low`，而 `resolve-role.mjs:10` 限制 `roles.json` 条目仅允许 `agent` 和 `model` 字段，无法在全局配置中保存首选 effort。
2. **强制 `arena` 门控与小规模特性设计存在张力**
   - `feature.md:14` 写明当实现存在多种合理形态（含错误处理、抽象层、测试结构）时强制走 `arena` 且“no skip-with-reason escape”。对“给 CLI 加 `--json`”这类任务，该条款会与 `code-design` 的“ownership 明确时单一方案即可”以及用户仅期望常规 feature 团队的预期产生冲突。
3. **普通独立代码审查缺少专用 role key**
   - `model-config.md:30,32` 要求普通审查必须换模型与干净上下文，但 9 个上游 role key 中没有 `code-review`，只能复用 `interrogate reviewers` 或依赖临时覆盖，在无 `roles.json` 场景下语义不够直观。
4. **`poteto-mode/SKILL.md` 残留未适配的 Cursor 插件依赖**
   - `poteto-mode/SKILL.md:26-27` 仍把 `/deslop` 与 `control-cli` / `control-ui` 指向 `cursor-team-kit` 插件；在 Claude Code / T3 环境中不可用，落地时必须按 `opening-a-pr.md:7` 显式上报为缺失能力而非静默跳过。
5. **规划期本地 MR 草稿缺少统一状态标注约定**
   - `opening-a-pr.md` 要求规划阶段即维护草稿且严禁把未完成写成已验证，但未给出 `[Planned]` / `[Completed]` 与 `Commit range: Pending` 的标准字段，容易在人工或子代理增量更新时混入未验证声明。
6. **源树与生成树行尾符哈希不一致，且本试点未覆盖安装态闭环**
   - `F:/zsw/cursor_plugins` 当前存在 693 条未提交变更，`pstack/` 与 `harness/pstack/claude-code/` 多个规则文件因 CRLF/LF 不同产生不同 SHA256（LF 归一化后一致），容易影响基于原始字节哈希的漂移校验。
   - 本次按绝对路径手工读取规则文件，未验证 Claude Code / Codex / Pi 三端自动加载、跨项目 `isolation: worktree` 基线行为、真实子代理派生与远端平台发布。

---

Skipped: did not run `git diff` across all 693 dirty entries in `F:/zsw/cursor_plugins`, did not inspect `codex` omitted models via search, and did not read leaf `principle-*` files beyond the required rule set.
Risk: this pilot only proves manual rule loading and confirmation gating for one fresh executor; client auto-discovery across Claude/Codex/Pi and cross-project worktree isolation remain unverified.
