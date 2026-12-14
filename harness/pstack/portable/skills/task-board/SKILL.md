---
name: task-board
description: "Maintain a single-file working-state blackboard (BOARD.md) for multi-round investigations, experiments, or long-running tasks: 30-second causal view at the top, current valid Truth and ruled-out paths below, raw artifacts off-board under data/R<nn>/. Use for /task-board, multi-round debugging/profiling, or when fresh workers and humans need a fast cold-start state snapshot."
disable-model-invocation: true
---

# Task board

In Codex, read [the Codex runtime](../poteto-mode/references/codex-runtime.md); in Pi, read [the Pi runtime](../poteto-mode/references/pi-runtime.md) before executing this skill. Read only the matching client instructions.

Keep one canonical working-state blackboard (`BOARD.md`) so a long-running or multi-round task shares a living project state instead of a growing chat transcript.

## Role vs other records

- **`BOARD.md` (this skill):** Mutable current state. Overwrite stale claims so a human or a fresh worker can cold-start in 30 seconds.
- **`decisions.tsv` (show-me-your-work):** Append-only audit trail. Never edit history; use it when you also need a reviewable decision log.
- **`data/R<nn>/`:** Cold data plane for raw logs, traces, build metadata, and long reports. Read on demand via file pointers; never paste raw payloads into chat or `BOARD.md`.

## The format

Copy [templates/BOARD.md](templates/BOARD.md) to start a clean board.

- **Top (~25 lines) — 30-second causal view:**
  - `North Star`: fixed goal, measurable acceptance criteria, hard constraints, and source repo/base.
  - `Now (Why & Next)`: active round and owner, causal link from the previous step, and the expected pass/fail branch.
  - `Causal Timeline`: one line per round (`hypothesis/action -> result/finding -> next`).
  - `Control Panel`: current `State`, `Code Head`, optional `Artifact` fingerprint, `Unblock Action` when externally blocked, and optional `Audit Trail` link.
- **Bottom — `Truth` (current valid knowledge only):**
  - `Confirmed Facts`: verified findings, each with a concrete evidence pointer (commit SHA, `file:line`, or `data/R<nn>/...`).
  - `Active Hypothesis & Approach`: the current working theory and direction.
  - `Ruled-out Paths`: disproved hypotheses or abandoned rounds with a one-line reason and evidence pointer so later rounds do not repeat them.

## Where it lives

- **Inside a Home Repo task directory** (e.g., `projects/<proj>/tasks/<task>/`): track `BOARD.md` in git and keep `data/R<nn>/` git-ignored.
- **Inside a standalone repo:** store under `.task-board/<task-slug>/` (`BOARD.md` + `data/R<nn>/`) and add `.task-board/` to `.git/info/exclude` unless the project explicitly tracks it.

## Rules

- **Single writer:** Only the main thread or task owner edits `BOARD.md`. Subagents and collaborators never edit `BOARD.md` directly; they write detailed outputs under `data/R<nn>/` and return a short receipt proposing updates to `Now`, `Causal Timeline`, and `Truth`.
- **Overwrite stale truth, preserve raw evidence:** Update `Truth` in place when new evidence supersedes an older claim. Never delete failed `data/R<nn>/` artifacts; record the failure in `Ruled-out Paths` with a pointer to the preserved artifact.
- **Pointers, not payloads:** Keep `BOARD.md` concise. Every factual claim cites a path, SHA, or `file:line`; long tables, traces, and logs stay in `data/R<nn>/`.
- **Cold-start handoff:** Give a fresh worker or new session the `BOARD.md` path plus only the 1–2 specific `data/R<nn>/` files needed for its step, rather than relaying chat history.

## Common operations

- **Status:** Reply with the top ~25 lines (`North Star`, `Now`, `Causal Timeline`, `Control Panel`) without interrupting active work.
- **Pause or external block:** Set `State` to `PAUSED` or `BLOCKED_EXTERNAL`, record the exact human action in `Unblock Action`, and keep `Code Head` and `Artifact` populated so recovery reuses them.
- **Pickup:** Read `BOARD.md` first and continue from `Now`. Do not re-derive `Confirmed Facts` or retry `Ruled-out Paths` without new evidence.
- **Rollback to `R<k>`:** Keep abandoned `data/R<nn>/` directories intact, record the lesson in `Ruled-out Paths`, restore `Active Hypothesis & Approach` and `Code Head` to the `R<k>` baseline, and branch or revert safely.

## Composing this skill

Other skills and playbooks route their working-state blackboard here instead of inventing a second format. Reference `task-board` by name and let it own the `BOARD.md` schema and single-writer rule. Pair it with **show-me-your-work** when an append-only audit trail is also needed.
