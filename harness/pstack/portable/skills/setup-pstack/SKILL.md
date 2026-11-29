---
name: setup-pstack
description: Configure agent and model targets for pstack’s existing work categories. Detects your available models and writes the confirmed global role configuration. Use for /setup-pstack, "configure pstack models", "pstack budget", or changing pstack's model choices.
---

# Setup pstack

In Codex, read [the Codex runtime](../poteto-mode/references/codex-runtime.md); in Pi, read [the Pi runtime](../poteto-mode/references/pi-runtime.md) before executing this skill. Read only the matching client instructions.

Read [model selection](../poteto-mode/references/model-config.md). Preserve the nine upstream configuration keys, with agent/model objects for single seats and lists for panels. Do not invent a separate job-title taxonomy.

1. Detect this client's execution capabilities. In T3 inspect actual enabled providers, constraints and models; complete truncated results with targeted search. In native clients inspect their real tools and model choices, not T3-only APIs. A short native alias is not a proven mapping to a precise model ID.
2. Check [repository ownership](references/managed-config.md) first. For a managed installation, read and edit its verified repository source and apply through agent-config; never edit only the runtime copy. Otherwise read the user's existing `~/.config/pstack/roles.json` if present. Preserve entries this environment cannot validate and mark them as such. Do not replace another client's exact IDs with native short aliases. Do not import legacy files unless the user explicitly asks to migrate them.
3. Show the entries needed for the user's work, their agent/model targets and panel seats. Ask the user to accept or adjust the choices. Leave unused entries absent. A missing global file is not a reason to choose hardcoded models. Invocation-only overrides are not saved unless requested.
4. Validate object/list shapes and selected models using the current environment. Use [the resolver](scripts/resolve-role.mjs) against a candidate file before saving to the identified authority. Required unavailable targets remain unresolved. Keep a recoverable copy when updating an existing configuration.
5. Save the confirmed choices to the identified authority (and apply the managed resource when applicable), then resolve the requested entries again from the saved file. Report the location and which selections are verified here versus unverified in another client. The configuration contains only agent/model; effort is host-default or explicitly requested for the current task.

If the project needs executable verification, offer the existing create-verification-skill or formal-verification skill only when relevant; installing a verification harness is separate from selecting models.
