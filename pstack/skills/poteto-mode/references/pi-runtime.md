# Pi runtime

Read [runtime term mappings](runtime-terms.md) for this client before executing upstream tool references.

Pi reads Agent Skills directories and their bundled resources. Use `/skill:poteto-mode` (or `/skill:<name>`) for explicit invocation. Follow the effective skill path Pi supplies; do not assume a Claude plugin or named Claude Agent is registered.

Use Pi's currently exposed read/edit/write/bash tools and any actually installed extension tools. Map todos and questions to exposed capabilities, or maintain a concise checklist and ask the user directly. Pi's model/provider identifiers are not automatically T3 instance IDs or Claude short aliases. Read [model selection](model-config.md), and validate a requested target before starting work.

When T3 tools are exposed, read [T3 execution](t3-runtime.md). Without T3, inspect native/extension subtask support; do not invent an Agent tool. If a required cross-model panel or isolated child cannot run, report the missing capability and continue only independent authorized work. Do not substitute the parent and call that independent review. Installing a new extension is a separate concrete choice, not an automatic part of running this skill.

Pi supports `.agents/skills` and `~/.agents/skills`; preserve existing configured locations. New project-local skills use the project's convention or `.agents/skills`. Codex and Pi receive the same portable pstack group, so do not replace shared files with a Pi-only variant. Resolve references relative to installed files. Use only the active project's history; do not scan Cursor transcript locations.

Cursor cloud agents, `/loop`, Bugbot and built-in `create-skill` are not assumed available. Use real host event/command facilities without changing the original method, or report a mandatory missing capability. Keep source-code operations in the identified repository, not automatically the Home Repo. Do not run the Cursor/macOS worktree cleanup script in Pi. Use project platform tools for remote review, after the whole task is ready.
