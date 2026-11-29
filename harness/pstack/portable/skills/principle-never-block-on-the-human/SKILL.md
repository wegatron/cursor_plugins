---
name: principle-never-block-on-the-human
description: "Apply when tempted to ask 'should I do X?' on reversible work."
disable-model-invocation: true
---

# Never Block on the Human

In Codex, read [the Codex runtime](../poteto-mode/references/codex-runtime.md); in Pi, read [the Pi runtime](../poteto-mode/references/pi-runtime.md) before executing this skill. Read only the matching client instructions.

The human supervises asynchronously. Agents must stay unblocked. Make reasonable decisions, proceed, and let the human course-correct after the fact. This applies within the confirmed task scope and team; first obtain the agreed implementation/team/verification confirmation.

- Proceed, then present. Do the work, show the result. Don't ask "should I do X?" Do X, explain why.
- Make the system self-healing. When you notice a problem, log it and fix it in the next round.
- Irreversible actions (force-push, delete production data, send external messages) still require confirmation.
- Reversible actions within confirmed scope proceed without repeated permission. Scope, team/model or new external verification changes return for concrete feedback.
- Product direction comes from the human. Execution should not block.
