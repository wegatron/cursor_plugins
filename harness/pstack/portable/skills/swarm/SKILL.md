---
name: swarm
description: "Fan out N parallel workers, drain them, and return one report. Use for /swarm, 'swarm this', or parallel coverage, races, gauntlets, and exploration."
disable-model-invocation: true
---

# Swarm

In Codex, read [the Codex runtime](../poteto-mode/references/codex-runtime.md); in Pi, read [the Pi runtime](../poteto-mode/references/pi-runtime.md) before executing this skill. Read only the matching client instructions.

## Start

Open a todolist with one entry per phase before launching anything.

1. Frame
2. Fan out
3. Aggregate
4. Report

## Phase A: Frame

1. State the done predicate and the artifact or report the swarm must return.
2. Choose the shape. Partition into slices, race N workers on identical briefs, or mix both. For a race or mixed shape, declare `first pass`, `rank all`, or `best-of` before spawning.
3. Read [model selection](../poteto-mode/references/model-config.md), resolve `swarm workers` or the explicitly approved race seats, and confirm the proposed team before implementation. Keep the selected model on failure; report an unavailable target instead of substituting.
4. Give each worker its own writable output when it writes. When workers verify or measure commits, each brief names the exact SHAs. A measurement brief also names the method (sample count, what one sample is, order). The worker records both in its result.

## Phase B: Fan out

Start the approved workers using the active client adapter; in T3 follow [T3 execution](../poteto-mode/references/t3-runtime.md). Parallelize only independent writes in verified isolated checkouts; an approved shared workspace has one writer.

Record and verify the actual repository and starting commit. Do not assume a cloud-base field exists in the active tool.

Every brief includes the Home Repo task entry and confirmed plan, actual source path/version, required standards and separate report path. Every brief stands alone. Include the goal, scope, exact slice or race arm, how to verify, and what to report. Reports use `PASS`, `ISSUES`, or `BLOCKED` with evidence. A worker that can prove a defect reports `ISSUES` and lists every issue it can prove, not only the first.

If a worker drops out, proceed with N-1 and note it.

## Phase C: Aggregate

Read the terminal results. Drop a result that does not record the SHAs and method its brief names, and respawn that worker once. After a second miss, record a gap. A gap does not count as a pass. For coverage, every required slice needs a result. For a race, apply the selection rule declared up front. Use first pass, rank all, or best-of. Do not paste raw worker dumps.

## Phase D: Report

Return one consolidated in-chat report with a result table, issue one-liners, gaps or dropouts, and the race rule when used.
