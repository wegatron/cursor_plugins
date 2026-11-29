# pstack 适配实施记录

## 范围与状态

规格为 agent-config 的 `specs/pstack-adaptation.md`（Issue wegatron/agent-config#11）。源码基线 `b7b93c36be9bcc36a74db438e0fd385d660bc559`，agent-config 基线 `1d1b2cd`。两个仓库均在原 main 分支实施，未推送或切换日常客户端安装。

已实现配置 CLI、Claude/portable 生成树、客户端与 T3 说明、团队确认、标准加载、开发中本地 MR 草稿与 task 完成后集中发布，以及 agent-config 的 fork 配方、来源识别和失败回退。保留上游角色/arena/interrogate/comment-sicko 方法。真实客户端迁移仍后置；以下证据不能理解成全部规格验收已完成。

## 改动与验证入口

| 责任 | 权威源 | 验证 |
| --- | --- | --- |
| 九个配置项与当次覆盖 | `skills/setup-pstack/scripts/resolve-role.mjs`、mode `references/model-config.md` | 子进程 CLI 测试：JSON、exit 0/2、部分覆盖、面板替换、损坏配置 |
| 双安装树与必读引用 | `scripts/generate-pstack-harness-trees.mjs`（仓库根） | CRLF、二进制、链接闭包、索引执行位三态、祖先 junction 拒绝 |
| 团队/标准/本地 MR | mode、worker、相关技能/playbook 与客户端 references | docs/runtime 静态扫描；独立执行者行为试点 |
| fork 安装迁移 | agent-config 的 packages/importer/安装器、catalog | 真子进程临时 home 测试；来源/失败停止/恢复启用状态/停旧/Hermes不自动启用 |
| 分发内容与加载 | 根 `scripts/verify-pstack-install.py` | Skills CLI 临时安装逐文件比较，Codex app-server `skills/list`，Pi RPC `get_commands` |

运行：

```text
node --test pstack/skills/setup-pstack/scripts/test/*.test.mjs scripts/test/*.test.mjs
node scripts/validate-plugins.mjs
node scripts/check-pstack-docs.mjs
node scripts/check-pstack-runtime.mjs
node scripts/generate-pstack-harness-trees.mjs --check
python scripts/verify-pstack-install.py --pi-cli <Pi的dist/cli.js>
```

在 agent-config 运行：

```text
.venv/Scripts/python.exe -X utf8 -m unittest tests.test_integration tests.test_pstack_install
```

## 实测结果

- Node 新增测试 11/11 通过；插件定义、文档链接、运行规则扫描与完整生成树检查通过。
- Skills CLI 临时安装 59 个技能，525 个文件逐字节相同，保留脚本、references 和 agent 定义。
- Claude CLI `plugin validate` 已验证完整生成插件的 manifest；它不等于新会话自动加载。
- Codex app-server 实际发现 59 个技能，并校验每个路径。Windows 的 Known Folder 发现仍会读取真实用户的 `.agents/skills`，因此隔离加载使用临时 `CODEX_HOME/skills` 的安装内容副本；不能把真实用户目录里同名的旧技能当成通过。
- Pi `@earendil-works/pi-coding-agent` 1.7.0 在 npm 临时缓存运行，RPC 实际列出 59 个 `skill:` 命令，逐项确认 sourceInfo.path 指向临时 home 的 portable 安装。没有注册/启用 T3 Pi provider，没有改真实 Pi 设置。旧 `@mariozechner/pi-coding-agent` 0.73.1 已标记弃用，本次支持证据以 1.7.0 为准。
- agent-config 集成与安装测试 49/49 通过。最终全量 98 项，93 项通过，4 failure + 1 error。完整测试曾因 Python 环境缺依赖失败；使用项目虚拟环境并补齐声明的 ruamel.yaml 后，Hermes 部分仍有 4 failure + 1 error，在原基线 `git archive` 的临时副本中逐一复现（94 个基线测试）。均为既有 Windows 路径/路径逃逸处理问题，本次未扩展修改。
- 上游 statechart 全量测试在 Windows 出现 POSIX 启动器/信号测试失败与超时，本轮终止该测试进程；没有改 statechart 源码，未宣布其通过。CI 保留 Ubuntu 全量 `.test.ts`，Windows 执行本次跨平台 `.test.mjs` 与生成/安装检查。当前机器无可用 WSL，Linux CI 尚待远端实际执行。

## 审查与试点

Standards 独立审查未发现新引入的阻断问题；指出基线已有生成器祖先目录重定向风险，已在本次生成器加固并以真实 junction fixture 验证拒绝删除。

Spec 独立审查三项已修正：Claude 切换唯一启用与安装失败恢复；导入历史 Hermes 只观察不启用 fork；restack 审核同时比较实际 diff、范围、基线和依赖上下文，patch-id 仅辅助。前两项通过子进程回归验证，第三项已在实际调用步骤修改，非只在总则覆盖。

[只读行为试点](t3-behavior-pilot.md)使用 Claude 执行端与 Neon 模型：缺少角色配置且团队未确认时不开工、不补默认模型；给出团队提案与明确待实现/待验证的 MR 草稿。请求 effort high，实际后端 effort 无独立遥测时记为未知。试点指出 playbook 残余的自选 reasoning 语句，已统一改为宿主默认或用户当次明确设置。其余建议（新增 review key、放松 arena、复制注释/状态规则）没有采纳，因为当前规格明确保留上游结构或已有相应约定。

[实写行为试点复核](t3-write-pilot.md)已完成最终产物检查：Neon 在隔离样例中实现两个顺序 ticket，父线程 Codex 重跑 8 项子进程测试全部通过，核对写入范围、基线、哈希与本地 MR 草稿。修正一处草稿对基线的错误描述。未把父线程复核当作额外新上下文审查，也未把零注释当作独立 comment-sicko 执行。

## 尚未完成的验收

- Claude 原生插件新会话自动发现/加载完整验证；本轮 Claude/T3 试点是显式路径加载。
- Linux CI、跨 projectId + isolation 的实际 checkout 基线组合，以及各宿主中断后恢复/版本失效的完整行为矩阵。
- 项目所需 cursor-team-kit 的 deslop/control 能力在当前宿主未验证，不能把未执行步骤当作通过。
- 真实切换前的旧启用状态/锁/技能内容备份、fork远端拉取与三端新会话复核，以及 Codex/Pi 共享目录影响确认。当前仅实现并验证隔离迁移逻辑。

以上是明确未验收项，不是已通过事项。当前提交可供审阅，不应直接据此宣布全部运行组合支持或执行真实切换。
