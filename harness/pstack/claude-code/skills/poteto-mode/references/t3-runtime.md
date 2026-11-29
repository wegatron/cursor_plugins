# T3 execution

Read [runtime term mappings](runtime-terms.md) for this client before executing upstream tool references.

Read this when T3 tools are present, regardless of the client running the current model. Read [model selection](model-config.md) before delegation. Consult active schemas rather than inventing parameters.

1. Discover capabilities before the first T3 delegation. Complete a truncated directory with a targeted search. Refresh after a relevant failure or user-selected provider change.
2. Use a native child only for the same provider, a directly supported model and foreground execution, with no extra settings or separate checkout. Claude's native Agent uses `run_in_background: false`. Use `delegate_task` for cross-provider targets, background work, extra options, isolated checkout or an explicit user request for that tool.
3. Give every child the standalone goal, scope, completion test, actual source repository/base/head, writable files, report destination, confirmed plan and task-entry links. Include the installed [worker rules](../worker.md), [poteto agent definition](../../../agents/poteto-agent.md) when applicable, and the actual paths of required project standards. A child does not inherit this conversation.
4. Keep `taskId` and the returned link. Follow `next` and completion notifications. Do not poll a running task's status or add sleep/watch loops. Read its result when completion wakes the parent. Use `task_cancel` when work is no longer needed.
5. A new review, retry or re-check is a new delegation with the original brief, findings, responses and new version. Do not send another review through the backing child thread. Make small accepted corrections directly where authorized.
6. Child business questions return to the parent; host permission requests still use host mechanisms. Children do not delegate again unless the approved brief explicitly permits a subtask. Do not exceed the parent's runtime permissions.

## Source location and checkout

Home Repo holds the task record, not necessarily the code. Identify the actual source repository and T3 project. `isolation: worktree` is described as starting at the parent commit and excluding uncommitted changes; do not invent a base/branch parameter. Do not build the child's checkout in shell commands or in its prompt. Verify its actual Git root, remote and HEAD before writing.

Do not assume a cross-project `projectId` plus isolation selects a requested base. Use only combinations verified in this environment. If isolation is required but unavailable, report the constraint. A team-approved shared task may instead use a single writer in the actual source workspace, with a fixed candidate version and no concurrent writes during review. Never silently substitute shared writes for promised isolation. Prepare dependent changes in the agreed branch in order; do not reset the parent branch to make tooling fit.

Top-level threads are created only when the user asks for them. Use host lifecycle operations for T3-owned worktrees; the upstream Cursor cleanup script is not a T3 cleanup tool.

## Other tools

Use the host plan/question/file/command tools that are actually exposed. `Task`, `AskQuestion`, `generalPurpose`, `readonly`, cloud-agent fields and attachment fields in upstream examples describe intent, not a callable T3 schema. Paths in the brief replace file attachments; a read-only brief plus checking the diff does not claim filesystem enforcement.

For PR/MR operations use available host review tools when provided, otherwise the project's configured platform tools. Link created/pushed review requests and issues when host tools support it. Watch only through the required host event mechanism; children do not watch PRs. Cursor `/loop`, cloud dashboards, Bugbot and `/create-skill` are not assumed available. Missing necessary capability is a reported gap, not a reason to claim a skipped check passed. Do not send team messages or publish changes without the task's authorization.

When no-comments needs its agent, pass [Comment Sicko](../../../agents/comment-sicko.md) as a file to read. Keep its original comment-editing responsibility and the caller's diff verification.
