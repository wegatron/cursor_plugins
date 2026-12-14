# <Task Title> — Task Board

## North Star
- **Goal**: <clear objective + measurable acceptance criteria>
- **Constraints**: <hard limits: disk, memory, compatibility, forbidden changes>
- **Repo / Base**: `<abs_repo_path>` @ `<branch_or_commit>`

## Now (Why & Next)
- **Step**: `[R01 · <owner_or_role>] <what is running or queued>`
- **Why**: `<causal link from previous round or kickoff>`
- **Expected Branch**: `<if pass -> next; if fail -> next>`

## Causal Timeline (1 line per round)
- `R01`: <hypothesis / action> -> <result / finding> -> <next>

## Control Panel
- **State**: `INIT | RUNNING | PAUSED | BLOCKED_EXTERNAL | DONE`
- **Code Head**: `<commit_or_branch>` | **Artifact**: `<optional_build_or_package_fingerprint>`
- **Unblock Action** (when `BLOCKED_EXTERNAL`): `<exact human action or none>`
- **Audit Trail** (optional): `<decisions.tsv path or none>`

---

## Truth (current valid knowledge only — overwrite stale claims)

### Confirmed Facts
- <verified fact with evidence pointer, e.g. `data/R01/baseline.json`>

### Active Hypothesis & Approach
- <current hypothesis and direction>

### Ruled-out Paths (do not repeat)
- <abandoned round or disproved hypothesis + 1-line reason + evidence pointer>
