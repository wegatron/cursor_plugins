# Model selection

Use one user-level configuration, `~/.config/pstack/roles.json`. When agent-config owns this file, its repository is the editing authority and the user-level file is the applied copy; setup follows [repository ownership](../../setup-pstack/references/managed-config.md). This does not add another runtime override layer. Keep these upstream keys and shapes:

- Object: `feature, refactoring`, `bug-fix`, `perf-issue`, `hillclimb`, `judgment and prose`, `swarm workers`.
- Nonempty list of objects: `arena runners`, `arena cross-judge pool`, `interrogate reviewers`.

Each object contains only `agent` and `model`, both nonempty strings. A runner/reviewer list supplies seats; the cross-judge pool supplies candidates for one judge. A configuration is not authorization to start that team. Keep arena's comparison and dropout rules; report skipped judging as skipped.

Resolve a selected entry with [the CLI](../../setup-pstack/scripts/resolve-role.mjs):

```text
node <resolver> --role "bug-fix"
node <resolver> --role "interrogate reviewers" --entry 0 --model <requested-model>
node <resolver> --role "arena runners" --override-file <invocation-overrides.json>
```

Invocation choices override global fields. Whole-list replacement uses the override file, with the same role/object/list shape; it is temporary input, not another persistent configuration layer. List field overrides need an explicit zero-based `--entry`; never broadcast one model to every seat. `--config` selects a file only for an explicit migration or isolated test. The resolver never changes configuration or calls a provider. It returns JSON with selected entries and field sources (exit 0), or a specific error (exit 2).

Keep unconfigured, unused entries absent. Missing required targets and malformed configuration are reported, not replaced with built-in defaults. Do not use `auto`, `inherit-parent`, a hardcoded fallback, or a budget ladder. The parent stays on its current session model. Effort is the host default unless the user explicitly requests a setting for this task; validate that setting against the real tool options.

## Check executable targets

In T3, `agent` matches an exact provider instance, or an unambiguous driver. Inspect enabled/can-run flags and constraints. The capabilities list is short: if the requested model is omitted, use its search facility before calling it unavailable. Pass the exact provider and model to the tool. An execution failure is not permission to choose another model.

Without T3, client identifiers are `claudeAgent`, `codex`, and `pi`. A T3-specific instance that cannot be identified locally is unavailable in this environment. Native short model aliases require a documented mapping to the requested model, or an explicit invocation override. Never guess an exact model from a short alias. Configuration resolution and ability to execute are separate results.

The execution client is not the model vendor. Use documented identities or reported request/execution pairs, not arbitrary removal of model suffixes. Claude/Fable share a vendor; Gemini, GPT, Kimi and MiniMax are other known families. Opaque routing aliases require clarification before claiming cross-model/vendor independence. Record the requested target and the actual model if the runtime reports it; missing telemetry stays unknown.

Ordinary independent review uses a different model from the functional implementation and a fresh context. Comment-only editing does not force a third model; the no-comments caller still checks those edits. Functional corrections require review of the changed behavior. Arena judges follow arena's vendor rule, not the execution client's brand.

Use the calling playbook's original key. Verification and mechanical workers use `swarm workers`; prose/judgment helpers use `judgment and prose`. A normal review may use a team-approved seat from `interrogate reviewers` without invoking interrogate. Invoking interrogate still runs its configured panel and proof standard.
