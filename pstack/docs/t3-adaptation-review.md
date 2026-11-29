# pstack 适配方案当前审查记录

## 当前状态

本轮由主 agent 全文审查，并委派本地 Claude 执行端的 Neon high 独立审查同一方案。独立结论为 **ISSUES**，主 agent 核实后已修订确定问题；修订后的版本尚未再次独立复审，不能沿用历史 PASS。

- 审查输入 SHA256：`69AC7FD7303749C8D425EE02C0A142BABC56FF523960A268E3A94F729C4B27AE`。
- 上轮修订版本 SHA256：`5ED3B83CD6CD9D0A865E463F8E4607D89134F71EF147909FC953AA35D046382E`。
- 源码基线：`b7b93c36be9bcc36a74db438e0fd385d660bc559`。
- 上轮只修改设计文档。用户后续单独授权修改 coding-style，详见下方；pstack 实现、安装和发布仍未执行。
- 请求配置：claudeAgent / gemini-4-neon[1M] / effort=high；provider 返回 executedModel=gemini-4-neon。effort 是编排层记录，不是底层推理遥测。

当前要求见[方案](./t3-adaptation-plan.md)。旧轮次的 PASS、固定角色、只读 comment-sicko、每 ticket 单提交、一 task 一 MR 等已被后续需求修改，保存在[历史记录](./t3-adaptation-review-history.md)，不能用于判断当前方案状态。此前两轮复审上限对应已结束的旧审查；本轮是用户另行请求的一次全文审查，不自动追加复审循环。

## 后续已确认的标准接入

用户进一步要求消除重复：coding-style 只引用当前 pstack 的 agents/comment-sicko.md（portable 包对应 no-comments/references/comment-sicko.md），已移除复制的判定细则。引用用于读取标准，不自动启动该 agent；Doxygen 仍仅负责格式。

用户确认设计/实现/审查分别引用 code-design、coding-style、code-quality-review，保留原 pstack 流程及 interrogate 的运行证据要求；注释冲突选择先按 comment-sicko 标准调整 coding-style。本次直接修改 agent-config 中 coding-style 的权威源及 Doxygen 参考，保留不改无关注释的范围约束；Codex 现有符号链接直接指向该源。pstack 接入步骤写入方案 §6 和摘要 K，尚未实施。原方案哈希不再代表这一增量后的文档。

## 本轮问题处理

| 发现 | 核实结论 | 本次调整 |
| --- | --- | --- |
| M1 原生/T3 配置 | 确有非 T3 解释边界缺失；不接受“所有配置必然一侧全面失败”的绝对表述，取决于实际工具支持 | §3.2 明确客户端标识、精确 ID 与原生别名处理；setup 保留当前环境不能验证的配置，禁止自动覆盖；区分解析成功与可执行 |
| M2 模型身份与厂商 | 执行端不等于模型厂商；目录没有 canonicalId 不等于不能判断明确命名的型号 | §3.1 分开实际模型和 vendor 判断；使用已知厂商归属、明确映射与请求/执行回报，不采用盲目删除所有命名空间及后缀的建议 |
| M3 portable 注入与 agents 链接 | 确认现有生成器只注入 Claude adapter，源技能主要是纯文本 agent 类型 | A/D/§6 明确加入源 agents 链接；F/§7 明确 wrap 技能的 Codex/Pi 条件读取行及相对路径计算，检查 runtime 对非豁免术语的处理 |
| M4 Pi 命令正则与参考章节 | 原 SLASH 仅认识 pstack 前缀，会把 /skill:name 截成 /skill；参考章节此前未列明 | G/§8 加入 Pi 前缀识别和正反用例；H/§8 列明 guide 06/07/09 具体章节及参考范围，其他通用检查保留 |
| M5 清单遗漏/误列 | babysit 默认 gh，autopilot 早开 PR，与当前要求冲突；三份无具体参数冲突的技能无需源改动 | A/D 摘要加入过程 MR 草稿与末尾发布；§6 纳入 babysit、recall、各 /loop 调用和 multi-phase-plan；保留 ketchup 及两条 principle 源文件；worktree-cleanup 首版仅加适用条件，不迁移专用删除脚本 |
| M6 阶段 J | 来源格式、旧来源 capture、--home 不传子进程环境以及 Hermes 配方/绑定区分均需明确 | §7 明确 URL/skillPath 比较、历史来源只记观察且跳过 capture、单测替身与实装隔离环境、保留 Hermes 配方但禁用当前绑定 |
| M7 文档状态/审核复用 | 历史“最新”段落与旧两轮授权容易误读；仅 SHA 变化不应机械全量重审 | 当前记录与历史分开；方案状态和末尾授权说明更新；审核复用检查完整 diff、范围及上下文，patch-id 仅作辅助 |
| P1 arena 必需裁判矛盾 | §3 要求必须有裁判，§6 保留上游缺席处理，两处不一致 | 沿用上游缺席披露，不把跳过记为已审；不自动换模型的例外单独说明 |
| P2 注释写入与独立性 | “所有文件写入者都不能与 reviewer 同模型”超出用户的功能实现独立审查要求，可能强制第三模型 | 普通注释编辑不自动增加模型排除条件；仍由 no-comments 调用者复核 diff；涉及功能修改则重新确定该部分独立审查 |

源码核实入口：poteto-mode/SKILL.md、arena/SKILL.md、no-comments/SKILL.md、poteto-mode/playbooks/{babysit,autopilot-full,autopilot-stack,multi-phase-plan,worktree-cleanup}.md；scripts/{generate-pstack-harness-trees,check-pstack-docs}.mjs；agent-config 的 packages.py、importer.py、install-plugins-and-packages.py 及 test_integration.py。主 agent 完整阅读方案，并针对上述冲突回读相应源码；未运行安装、生成或业务验证。

## 可选建议的取舍

- 全局配置新增 options：暂不采用。用户明确配置仅 agent/model；当前允许当次指定 effort。若希望持久保存推理档位，需要用户另行选择，不能以优化为由扩大格式。
- 改 --override-file 为 JSON 参数或 stdin：暂不采用。现有文件接口便于复现且避免 shell 引号问题，不是当前阻塞。
- 推理档位引用集中到 mode：采用。保留各技能对 Subagents 段的引用，仅改硬编码模型/档位，减少无必要修改。
- 生成前先 stage 新源文件：采用，已写入实施顺序，与 Git mode 设计一致。

## 仍需实施验证

Pi 实际运行、原生工具与精确模型的可表达性、T3 跨项目 checkout、portable 真实安装闭包、Windows/Ubuntu 字节和执行位、安装器配置根隔离、MR 平台工具及本地草稿发布行为，均按方案在实施时验证。这里没有把“尚未运行”当作已证明失败，也没有把设计修订当成运行验证通过。

独立报告：[pstack 当前方案全文一致性审查 · Neon high](t3-thread://v2/19db28d3-9a9c-4445-93bd-5c26fbf160d7/thread:delegated-task:command%3Amcp%3A79aa8b5f-7ce0-40eb-b36e-c91b9fd06c33%3Adelegate-task%3Ace88e078-f53c-46a0-ae9c-7bde4afc9573)
