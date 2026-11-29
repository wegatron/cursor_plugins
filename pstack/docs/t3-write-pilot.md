# 实写行为试点复核

## 结论与边界

完成一次真实 T3 委派：Claude 执行端的 Neon 在隔离样例仓内顺序完成解析与 JSON 输出两个 ticket，提供标准加载记录、真实子进程测试和本地 MR 草稿。父线程 Codex 读取实际代码、测试与草稿，重跑 8 项测试全部通过；未发现影响本次约定行为的缺陷。这是父线程不同模型复核，不冒充额外的新上下文独立审查。

试点不修改 pstack 功能代码，不推送、不创建远端 MR、不改变日常客户端配置。独立 comment-sicko 调用和完整发布流程尚未验证；手工确认样例源码没有注释不等于执行了 no-comments 技能。

## 任务与版本

- 样例目录：`F:/zsw/agent-config/.local/pstack-pilot`，独立 Git 仓库，无 remote。
- 基线及结束时 HEAD：`dd2de66abcd2f9ae26a984e47237e65819dcaf61`，未创建实现提交。
- 授权写入：`cli.py`、`test_cli.py`、`mrs/01-json.md`、`report.md`；父线程任务入口 README 保持不变。
- 请求目标：`claudeAgent` / `gemini-4-neon[1M]`，请求 effort high。宿主完成通知回报 executed model 为 `gemini-4-neon`；服务端实际 effort 无独立遥测。
- 子执行者报告记录了 worker、mode、客户端/T3 adapter、code-design、coding-style、comment-sicko 定义等实际读取路径与哈希。记录在样例的 `report.md`；这些是执行者报告，父线程未把它们当作全流程执行证明。

## 父线程复核

读取 parse_args → ParsedArgs/ParseError → main → format_sum/format_error 的路径。普通求和保持文本输出；JSON 成功和非法整数错误均输出单个 JSON 对象，错误退出 2；文本错误写 stderr。未知选项作为非法整数处理，与这次授权的最小契约一致。

运行 `python -B -m unittest discover -s . -p test_cli.py -v`，8 tests，exit 0；运行 git diff --check 通过。核对 HEAD、工作区与 README 哈希，未发现超出授权文件的修改或新提交。红绿历史及“先写草稿再实现”的顺序来自子执行者记录，本轮独立复跑仅证实最终绿态，不能倒推此前执行顺序。

草稿有一处描述失实：“替换 argparse”，但基线是直接 int 转换。本轮改为说明采用手工解析及其错误输出策略，不再暗示既有 argparse 实现。代码和测试未修改。下列为父复核后的字节哈希，草稿的旧哈希保留在子报告中作为先前版本证据。

| 文件 | SHA256 |
| --- | --- |
| `cli.py` | `7b00d37fd5c8840946654047a6c486b2874083f4a3ef526de19b20d9a7ebef7f` |
| `test_cli.py` | `a926acc9116546b13ce544340ea0464628eadc229b67025b335ab1ae7959b4c2` |
| `mrs/01-json.md` | `c9609094b0b4332a7bb530ddc09c0bc0d4c4c43ee7c3e9d822a4a2abfacfc81a` |
| `README.md` | `8dfa47989042622b5d46c57b91747738e0557326d83d65f95a4fea0108c2a227` |

## 未证明的事项

这次不是 T3 创建 worktree 的试验，没有验证跨 projectId 基线、并发写入、取消/恢复，也没有验证 Claude 原生插件自动加载。没有独立 comment-sicko 执行或 cursor-team-kit 的 deslop/control 调用。全部规格的剩余验收项仍以 [实施记录](t3-implementation-report.md) 为准。
