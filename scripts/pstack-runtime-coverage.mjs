import { readFileSync } from "node:fs";
import { join } from "node:path";

export const TERMS = [
  { key: "`Task`", re: /`Task`|\bTask (tool|subagent|call)/ },
  { key: "`AskQuestion`", re: /AskQuestion/ },
  { key: "todolist", re: /\btodo ?list\b/i },
  { key: "generalPurpose", re: /generalPurpose/ },
  { key: "poteto-agent", re: /poteto-agent/ },
  { key: "comment-sicko", re: /comment-sicko/ },
  { key: "`readonly: true`", re: /readonly: (true|false)|readonly\/Ask/ },
  { key: "`environment: \"cloud\"`", re: /environment: "(cloud|local)"/ },
  { key: "cloud_base_branch", re: /cloud_base_branch/ },
  { key: "`run_in_background: true`", re: /run_in_background/ },
  { key: "`resume`", re: /`resume`/ },
  { key: "`file_attachments`", re: /file_attachments/ },
  { key: "claude-", re: /\bclaude-[a-z]+-\d/ },
  { key: "grok-", re: /\bgrok-\d/ },
  { key: "gpt-", re: /\bgpt-\d/ },
  { key: "inherit-parent", re: /inherit-parent/ },
  { key: "pstack-models.mdc", re: /pstack-models\.mdc/ },
  { key: ".cursor/skills/", re: /\.cursor\/skills/ },
  { key: "~/.cursor/plugins/", re: /\.cursor\/plugins|\.cursor-plugin/ },
  { key: ".cursor/rules/", re: /\.cursor\/rules|always-applied rule/ },
  { key: "agent-transcripts", re: /agent-transcripts|\.cursor\/projects/ },
  { key: "Cursor-only features", re: /Bugbot|Cursor [Aa]utomation|cursor\.(sh|com)\/automations|[Cc]loud [Aa]gent|built-in PR tool/ },
  { key: "gemini-", re: /\bgemini-\d/ },
  { key: "create-skill", re: /create-skill/ },
  { key: "upstream-source", re: /github\.com\/cursor\/plugins/ },
];

export function classify(text) {
  const keys = TERMS.filter(term => term.re.test(text)).map(term => term.key);
  if (/\*\*[a-z][a-z-]+\*\*|`\/[a-z][a-z-]+`/.test(text)) keys.push("Run another pstack skill");
  return keys;
}

export function checkRuntimeCoverage(root, texts) {
  const problems = [];
  const matrix = readFileSync(join(root, "skills/poteto-mode/references/runtime-terms.md"), "utf8");
  const rows = new Map(matrix.split(/\r?\n/).filter(line => line.startsWith("|")).map(line => {
    const cells = line.split("|").slice(1, -1).map(cell => cell.trim());
    return [cells[0], cells.slice(1)];
  }));
  for (const key of new Set(texts.flatMap(classify))) {
    const cells = rows.get(key);
    if (!cells || cells.length !== 4 || cells.some(cell => cell.length < 8)) problems.push(`No complete Claude/Codex/Pi/T3 runtime mapping for ${key}`);
  }
  for (const path of ["docs/harness/claude-code.md", ...["codex", "pi", "t3"].map(client => `skills/poteto-mode/references/${client}-runtime.md`)]) {
    if (!/\]\([^)]*runtime-terms\.md\)/.test(readFileSync(join(root, path), "utf8"))) problems.push(`${path}: missing required runtime-terms link`);
  }
  return problems;
}
