# pstack in Claude Code

Read [runtime term mappings](../../skills/poteto-mode/references/runtime-terms.md) for this client before executing upstream tool references.

Read [model selection](../../skills/poteto-mode/references/model-config.md). If T3 tools are present, also read [T3 execution](../../skills/poteto-mode/references/t3-runtime.md); its lifecycle is the one to use for T3 delegates. Do not translate a configured non-Claude target into the parent model.

## Tools and paths

- Cursor `Task` means delegated work. Native Claude uses Agent only when its schema can exactly represent the chosen target and foreground execution; in T3 use delegate_task for background, cross-provider, extra settings or isolated work.
- `AskQuestion` maps to the available AskUserQuestion tool, or a direct question when absent. Todos use TodoWrite when exposed, otherwise a small maintained checklist.
- Read another pstack skill through its actual local SKILL.md path. User plugin commands use `/pstack:<name>`. A hidden skill catalog entry does not mean the local file is unavailable.
- Native `poteto-agent` and `comment-sicko` may be registered as `pstack:poteto-agent` and `pstack:comment-sicko`. In T3 pass their actual installed definitions as readable paths. Never pick the highest cached plugin version behind the caller's back.
- Do not copy `environment: cloud`, cloud_base_branch, readonly, file_attachments, resume or run_in_background from Cursor into a different schema. Preserve the requested scope/isolation and verify the actual checkout. Native tools' read-only modes must not be described as enforcing more than they do.
- Project-local skills use the existing convention or `.claude/skills`. User skills use the effective Claude configuration. The model configuration is explicitly read from `~/.config/pstack/roles.json`, not an always-loaded legacy rule.
- Read current-project history from the actual host. Native Claude transcripts are within its configured project history; T3 records are read with T3 tools. Do not scan another project's history.

## Models

Agent may expose short aliases and effort options; only map an exact configured ID when the runtime documents that identity. Otherwise report that this native tool cannot express the selected target; offer T3 or a user-selected invocation override. Never omit the model as a fallback. setup-pstack preserves other environments' entries and writes only user-confirmed selections. Executable model identity is separate from the client name.

## Unsupported features

Cursor `/loop`, Automations, cloud dashboards, Bugbot and built-in create-skill are not assumed present. Use an actually supported equivalent that meets the goal, or report a missing mandatory capability. Do not fill required results with placeholders and declare completion. Do not run the Cursor/macOS cleanup script here. Use the project's forge tools and template for review requests; T3 review tools take precedence when available. Follow task-level local drafts and final publication timing.
