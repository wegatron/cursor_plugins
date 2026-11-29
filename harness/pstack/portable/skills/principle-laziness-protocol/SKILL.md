---
name: principle-laziness-protocol
description: "Apply when refactoring, evaluating diff size, or tempted to add abstractions, layers, or signal threading. Bias toward deletion and the smallest change that solves the problem."
disable-model-invocation: true
---

# Laziness Protocol

In Codex, read [the Codex runtime](../poteto-mode/references/codex-runtime.md); in Pi, read [the Pi runtime](../poteto-mode/references/pi-runtime.md) before executing this skill. Read only the matching client instructions.

- **Consolidate decisions.** Do not repeat the same choice in several places. Put it behind one source of truth and pass the result as a simple flag.
- **Minimize the diff.** Make the smallest change that solves the problem. Fewer lines beat "elegant" boilerplate.
