# 历史审查记录（不作为当前实施要求）

下文保留早期审查、用户调整及当时的表格。部分内容已被后续决定替代。当前要求以 t3-adaptation-plan.md 为准，当前审查状态见 t3-adaptation-review.md。

# T3 适配方案审查处理记录

范围：仅修改设计方案，不实施技能或客户端迁移。用户授权最多再进行两轮修订复审，初次审查不计入本次两轮上限。复审使用 Claude 执行端的 gemini-4-neon[1M]，effort=high；每轮新建委派实例。

## 第一轮修订

| 发现 | 主 agent 核实结果 | 处理 |
| --- | --- | --- |
| F1 跨仓隔离和基线 | 接受设计缺口；delegate_task schema 没有 base 参数且描述为 parent commit。仅凭 projectId 不能证明跨项目隔离语义；不接受将 reviewer 建议直接当成已验证解决办法 | §5 增加项目/源码映射与 checkout 核验；未验证组合保持待验证，提供经批准的 shared 顺序单写者路径；需要隔离时不自动降级 |
| F2 模型目录与原生工具 | 接受。已见 capabilities omittedModels、禁用 provider 与模型参数命名空间不同 | §3.2、§5 补目录搜索、能力约束、精确匹配及原生同步前台条件 |
| F3 manifest 版本 | 接受。validate-plugins.mjs 比较多个 manifest 的版本，pstack/.cursor-plugin/plugin.json 确实存在 | H 与 §7 加入同步更新，使用 semver fork 版本 |
| F4 Windows 生成 | 路径问题已通过只读 Node probe 重现：relative 生成反斜杠键，POSIX lookup=false；Git index 中 shell 入口为 100755，Windows stat 不是可靠的 Git mode 来源 | F、§7、§8 补 POSIX 键和基于 index 的模式策略，新增跨平台 fixture/CI；不修改全局 Git 设置 |
| F5 安装迁移 | 接受。packages.py 硬编码上游；check_target 只检查成员存在；main 在 installed=true 时跳过；enable_plugin 不停用旧插件 | J 纳入配方代码/导入器/安装检查/测试；显式迁移及备份回退，Pi/Hermes 暂停分发且说明共享目录仍受影响 |
| F6 CI/引用闭包 | 接受实施细节缺口。CI 仅 .test.ts，poteto-help 包外链接及 GITHUB 常量存在 | §7、§8 明确 .mjs 测试、两种安装根闭包与本地运行依赖，辅助文档跳转 fork |
| F7 下游冲突 | 接受。逐项核对 never-block、architect、autonomous-run、reflect、create-verification 等源码 | §6 扩充最小修改点，不靠主入口覆盖相反强指令 |
| F8 角色合并与独立性 | 接受歧义；不因角色数建议直接删掉既有按需能力 | §3.1 规定合并主角色键、预检、实际模型身份；§6 comment-sicko 改为只读报告 |
| F9 CLI/行为夹具 | 接受契约细节缺失 | §3.2 固定 CLI/JSON/退出码；§8 添加受控不收敛、版本失效/同树对照场景，区分演练与真实端到端 |

审查结论中“所有五项都是已证明阻塞”的表述需收窄：跨项目 T3 组合是能力未验证；安装迁移问题属于阶段 J，不能据此宣称 A–I 全部无法开展。Windows 路径、manifest 与安装跳过则有确定源码或 probe 依据。以上修订仍需独立复审。

待验证条件继续保留：fork 拉取认证、Skills CLI 实际复制资源、不同宿主的显式技能入口、跨项目隔离行为、Windows/Linux 生成一致性。没有把这些未运行事项写成已通过。

第一轮复审：ISSUES。F1、F2、F3、F5、F8、F9 已解决，F4/F6/F7 剩余细节归并为 N1–N3。reviewer 核对的第一轮方案 SHA256 为 E38E46E15DEB339E206E0CCB6EB24BDE8A09DF4F1A702AFBF1D998141A5D5FCA。

## 第二轮修订

| 发现 | 核实与处理 |
| --- | --- |
| N1 agent 定义三树引用 | 接受路径映射不明确。源树与 Claude 树链接各自本地 agents；T3 生成时按解析后的源目标身份映射到技能内副本，包含不同引用层级，不靠字符串替换。补源树与两棵安装树闭包。 |
| N2 检查与改动范围不一致 | 已通过 rg 核实列出的旧别名、固定 .cursor 路径和 /loop。H 加入 guide/10 与 poteto-help 的两份 reference；D 允许 automate-me/maintain-verification 的宿主路径改动，增加 visual-parity 的循环接点。参考性 Cursor 章节按明确文件/章节区分，不整文件放宽通用规则校验。 |
| N3 Windows 未跟踪执行入口 | Git index 确有五个源文件为 100755。修订要求 Windows --check 对所有预期可执行产物检查已跟踪且 mode=100755，未跟踪必失败，并增加首次生成的状态 fixture。 |

同时采纳四项非阻塞澄清：TERMS 对迁移说明的处理、J 的具体来源常量、安装步骤失败不再进入启用/覆盖错误、其他 marketplace 插件条目保持不变。

第二轮复审：PASS，可进入实施。N1、N2、N3 均已解决，未发现新的实质设计矛盾。授权的两轮修订复审已完成，不追加审查。

审查通过时的方案 SHA256：`B019A3884A0F4945EA848B6E062D37FE2AACFFC659EEFC9D00416E1FFB420FB6`。主 agent 当时回读文件确认一致；后续用户授权的措辞澄清见下文，不属于该哈希对应版本。执行端为 claudeAgent，请求模型 gemini-4-neon[1M]、effort=high，provider 返回 executedModel=gemini-4-neon；最终 reviewer 未独立核实实际生效的 effort，因此 high 记为请求配置。

审查后措辞澄清：用户确认调整 A，明确上游已有自主选流程和委派能力；将目标改为遵循用户的确认、交接和交付约定，删除“无限自主推进”和“用户无需逐步写提示词”这两处不准确表述，并在 §3.1 说明保留能力与适配范围。未改变配置、工具、阶段或验收契约，未追加第三轮审查，未实施技能改造。

后续按用户要求增加“改动前逻辑”列，并检查全篇表述：A 改为开工摘要、派工材料、最终提交证据和升级条件等具体行为，模型选择归 C；B/D 明确上游已有 worker 公共规则和共享角色配置，新文件只承载列明的多处共用内容；C/E 明确旧回退可以告知用户，问题在于未经选择就自动换型，不将上游一概描述为静默回退。F–J 列出实际生成、检查、安装和失败处理动作。纠正 mode Autonomy 外部操作条款误归 worker.md，以及把 T3 delegate_task 不继承对话泛化为全部子 agent 的描述。首轮“保证”改为待实施验收的目标，不宣称静态检查能保证模型执行行为。以上为用户授权的准确性与清晰度修订，没有追加模型审查或实施代码；原 PASS 仅对应上方记录的历史哈希。

审查通过仅指设计可实施，不代表实现验证完成。仍需在实施阶段完成配置脚本测试、Windows/Ubuntu 生成与文件模式验证、源树及两棵安装树引用闭包、临时 home 安装、真实委派行为试点。跨项目隔离、fork 拉取认证与宿主显式入口仍按实测结果决定支持范围。阶段 J 后置，确认共享客户端影响后才切换；实施期发现其他 playbook 接点超出方案范围时显式补报，不静默忽略。

用户后续确认收窄 B：保留上游 playbook 分工及九个模型配置项，取消新建 investigator/designer/implementer 等固定配置键；拟新增 roles.md 改为 model-config.md。配置值从单模型/模型列表分别扩展为 agent/model 对象/对象列表，保留 arena/interrogate 的席位与裁判池语义。同步更新 §3 的示例、调用映射、解析脚本的列表输入输出及 §8 验证要求。这是用户授权的设计变更，不仅是措辞调整；原 Neon PASS 不代表对该变更后的版本重新审查。未新增审查轮次，未实施代码。

用户补充团队确认要求：在开工摘要中单列团队方案，允许用户反馈增减成员、调整职责、模型和并行安排；主 agent 修订并重新核查后，等待用户确认再启动实现团队。确认可与开工摘要合并一次完成，当次选择不自动写回全局配置。§3 增加具体步骤，§8 增加反馈调整后的派工验收场景。

## 改动摘要逐项复核

最新本地 MR 描述要求：用户希望任务过程中逐步创建各小 MR 的描述，先留在本地供提前审核，整个 task 完成后集中发布。§4 增加本地草稿位置、增量更新、提交范围/diff 与审核版本记录，以及最终发布时核对草稿和回填远端链接的步骤；Opening a PR 分为过程中的描述准备和末尾远端创建，§8 补充验收。不会在开发期间自动创建远端 draft MR，未实际推送或建 MR。

最新 MR 划分约定：用户确认 task 全部完成并集成验证后可创建一个或多个 MR，替代此前“一 task 一 MR”。按改动意图、依赖和审查负担提出划分供用户确认；多 MR 分批合入的中间状态须满足项目检查，无法安全划分时保留单个 MR。每个 MR 独立说明，任务入口记录总览与合入顺序，修复更新对应 MR。§4 与验收场景已同步，未执行分支、推送或建 MR 操作。

最新 task 交付约定：用户通常在一个 task 的所有 tickets 完成后，推送一个 feat 分支并创建一个 MR。方案将 ticket 完成与远端交付分开：各 ticket 允许多个有序提交，临时分支成果按依赖整合，主 agent 在整个 task 验证完成后统一建 MR；后续反馈更新同一 MR，不默认每 ticket 建 MR 或 stacked MR。§4 与验收场景已补齐，既有推送/建 MR 授权不重复询问，合入仍按项目授权执行。

最新提交与交付约定：用户接受按改动意图和依赖整理提交，不再强制每 ticket 一个提交；小任务通常一个，多个独立改动保留有序提交，最终合入满足项目测试要求。用户业务开发不在 GitHub，方案区分本地提交/补丁与交付说明、项目实际平台的 PR/MR/评审单、推送及合入。保留上游 playbook 文件名，但不再将 Opening a PR 解释为所有项目均自动创建 GitHub PR。§2、§4、§6、§8 已同步调整；旧每-ticket 单提交规则仅作为历史记录保留，未修改用户其他仓库的全局指令文件。

最新适配范围调整：用户要求同时适配 Codex/Pi。方案区分客户端技能加载与 T3 编排两层；B 新增 codex-runtime.md、pi-runtime.md，并复用 t3-runtime.md。F 保留 Claude 插件产物，将原拟议 harness/pstack/t3 改为 harness/pstack/portable，供 Codex/Pi 共享安装同一内容，避免同名技能互相覆盖。J 的目标启用客户端改为 Claude/Codex/Pi，仅 Hermes 暂停分发；新增三端加载和实际工具验收。当前 PATH 未找到 pi，Pi 运行验证仍待实施期准备环境，不宣称已支持所有子任务能力。该范围变更未重新提交外部审查，未实施或安装。

最新原则调整：用户要求尽可能沿用 pstack 原逻辑，主要做环境适配，并可插入确认/反馈。已撤销 E 将 comment-sicko 改为只读建议的设计，保留其直接编辑注释及 no-comments 核对 diff 的流程；同步撤销 D 将 no-comments 自动改为可选、将 interrogate 放宽为源码证据准入的设计。feature/architect 原 arena 触发条件保留，所需成员在执行前纳入用户团队确认。仅需打包 comment-sicko 原文，不修改其职责定义；加入相应行为验收。下表 D/E 与前文 F8 中关于只读或证据准入变更的记录是此前方案历史，已被本次用户指示替代。模型配置、T3 调用及已确认的 Home Repo/团队确认要求保留。

最新用户调整：取消此前 Q6 确认的通用“两轮修复未收敛则提交决策选项”规则，沿用各技能/playbook 原有的重试、失败及受阻处理。方案 A、§3、§4 和 §8 已同步移除该新增停止条件及其受控演练；T3 新复查实例、版本对应和 C 的不自动换型要求保留。本记录前文有关两轮业务修复的内容属于历史方案；本次已完成的两轮独立方案复审是另一件事，其历史次数和结果不变。

用户要求逐项核实改动摘要，避免将上游已有能力描述为新增。主 agent 对照本地基线重新核实 A–J；本次没有再启动独立模型审查。本文前面的修订记录保留历史过程，当前实施范围以方案正文为准。

| 项 | 已核对的源码/章节 | 核对结论及本次处理 |
| --- | --- | --- |
| A | [poteto-mode](../skills/poteto-mode/SKILL.md) 的 Non-negotiables、Subagents、Playbooks；[worker](../skills/poteto-mode/worker.md)；[multi-phase-plan](../skills/poteto-mode/playbooks/multi-phase-plan.md)；[figure-it-out](../skills/figure-it-out/SKILL.md) | 上游已有目标、计划、部分流程的用户确认、委派和证据要求。摘要明确保留，仅补试点的开工团队确认、Home Repo 位置和最终提交对应关系；不再暗示原来没有需求/方案记录。 |
| B | [swarm](../skills/swarm/SKILL.md) 的 Frame、Fan out、Aggregate；[session-pickup](../skills/poteto-mode/playbooks/session-pickup.md)；[Claude adapter](./harness/claude-code.md) | 已有自包含派工、SHA、证据、缺口与恢复步骤。取消新增 task-handoff.md；差异回到 mode、worker 和相关技能。B 仅新增 t3-runtime.md，模型说明归 C，且保留原组队方法。 |
| C | [setup-pstack](../skills/setup-pstack/SKILL.md) 的 Detect、Budget/map/confirm、Write；mode Subagents；Claude adapter Models | 检测、确认、共享配置、九个单值/列表项本来就存在。改变的是 agent/model 值、配置路径、明确覆盖、取消默认换型与新增解析脚本。model-config.md 是新格式供多个调用处读取的说明，不另立职位体系。 |
| D | [feature](../skills/poteto-mode/playbooks/feature.md)、swarm、[arena](../skills/arena/SKILL.md)、[interrogate](../skills/interrogate/SKILL.md)、[no-comments](../skills/no-comments/SKILL.md) | swarm 原有的目标/范围/证据与缺口规则保留。摘要新增明确声明：arena/no-comments 启动条件、interrogate 源码证据准入、工具/路径和项目提交约定确实改变，不能笼统称所有方法不变。 |
| E | [poteto-agent](../agents/poteto-agent.md)、[comment-sicko](../agents/comment-sicko.md)、Claude adapter Subagent fields/Models | 默认模型、缺路径选最高版本、注释编辑与非 Claude 型号降级有原文依据。保留摘要中的具体改动，comment-sicko 改只读是本方案行为选择，不是上游原行为。 |
| F | [生成器](../../scripts/generate-pstack-harness-trees.mjs) 的 TREE、file、classify、render、--check | 当前仅生成 Claude 树；LF 正则、平台 relative 键和 stat 执行位均有源码依据。新增 T3 产物、路径改写、Windows 处理是实际工程改动，不是重建已有生成机制。 |
| G | [docs 检查](../../scripts/check-pstack-docs.mjs) 的 docs/MODEL_ID/链接扫描；[CI](../../.github/workflows/validate-plugins.yml) | docs 检查本来存在，当前 CI 未调用；CI 已有插件、harness、指定 .test.ts 检查。新增 runtime/配置测试与安装根检查，原静态检查继续保留，不承诺静态扫描能证明 agent 行为。 |
| H | [Claude marketplace](../../.claude-plugin/marketplace.json)、[plugin.json](../plugin.json)、[Cursor manifest](../.cursor-plugin/plugin.json)、README/setup/pitfalls/help 文档 | 改 fork 来源、marketplace 名和同步版本是分发来源变更，原作者与其他插件条目不动；更新示例使其对应新配置。 |
| I | 生成器与 [harness/pstack](../../harness/pstack/README.md) | 上游已经区分编辑源和生成产物。本项仅重建 Claude 树并增加 T3 树，不将“不手改产物”描述为新增机制。 |
| J | `F:/zsw/agent-config/agent_config/packages.py` 的 pstack_recipe/known_package；importer.py；安装脚本 check_target/enable_plugin/main | 上游来源常量、按成员存在跳过安装、只增补新插件启用和 Codex/Pi 共用路径均已核对。来源校验、旧插件停用、失败处理是实际迁移增量；阶段 J 仍后置，不因本轮文档调整启动安装。 |

正文同步：§3 不再描述三个新增公共文件；§4 改为已有规则的修改位置说明，并区分保留字段和新增入口链接；§6 明确 swarm 原有要求与 interrogate 的行为变化；§7 和实施步骤去除对新交接文件的依赖。原审查 PASS 对应的历史哈希不覆盖本次经用户要求完成的修改；没有改动技能实现或安装配置。

最终报告：[pstack 方案复审 2/2 · Neon high](t3-thread://v2/19db28d3-9a9c-4445-93bd-5c26fbf160d7/thread:delegated-task:command%3Amcp%3Aff3130ce-081e-4fec-b591-b48807bef9c3%3Adelegate-task%3Aee5a3759-6dfd-422a-b107-bdd212c55987)。
