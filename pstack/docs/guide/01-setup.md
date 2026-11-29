# Setup for this fork

Use the [installation instructions](../../README.md#install) and [model selection contract](../../skills/poteto-mode/references/model-config.md). The nine configuration keys retain their upstream purposes; select real agent/model targets. No budget ladder, inheritance alias or fallback model is selected automatically. Claude/Codex/Pi capabilities are checked independently.

Run setup-pstack through your client's explicit skill command, such as `/skill:setup-pstack` in Pi. Confirm choices before the global file is written.

## Run your first task

Invoke poteto-mode with your goal and repository. It reads the matching playbook and presents scope, team targets, verification and local MR slices for confirmation. Review that proposal before implementation; approved work then proceeds without repeated kickoff prompts.
