# Codex runtime

Read [runtime term mappings](runtime-terms.md) for this client before executing upstream tool references.

Read the actual installed skill and its relative resources; invoke a skill explicitly through the current Codex surface when needed. Keep project standards in their existing source/install locations. Do not load the Claude plugin adapter merely because this skill originated in pstack.

Use exposed file/command tools for reading and editing, the plan tool for todos, and the question tool (or a concise user question when unavailable) for unresolved decisions. Do not pass Cursor `Task`/cloud fields to native spawn tools. Inspect current tool schemas for native subagents, model selection and completion behavior.

If T3 tools are exposed, read [T3 execution](t3-runtime.md). Otherwise use only native capabilities that can express the selected [agent/model](model-config.md). Missing cross-provider, background or isolation support is a capability gap; do not silently use another model or have the parent impersonate a delegated reviewer.

Find project skills through the project's actual configuration; use `.agents/skills` for a new project-local skill absent an existing convention. User-level skills may be installed by the client's installer or linked by agent-config: inspect the effective path, do not assume a universal directory. This package's cross-skill links require the complete skill group. Use current-project history only; in T3 read thread records with its tools rather than scanning Cursor transcripts.

Cursor `/loop`, Bugbot, cloud dashboards and built-in `create-skill` are conditional capabilities, not default Codex tools. Keep the original goal and method; report a missing mandatory capability. Do not run the Cursor/macOS worktree cleanup script here. PR/MR operations follow the actual source project's platform and task-level publication timing.
