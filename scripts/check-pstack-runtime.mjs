#!/usr/bin/env node
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkRuntimeCoverage } from "./pstack-runtime-coverage.mjs";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "pstack");
function markdown(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(item => {
    if (["node_modules", "__pycache__"].includes(item.name)) return [];
    const path = join(dir, item.name);
    return item.isDirectory() ? markdown(path) : item.name.endsWith(".md") ? [path] : [];
  });
}
const problems = [];
const paths = [join(root, "README.md"), ...["skills", "agents", "docs/guide", "docs/harness"].flatMap(dir => markdown(join(root, dir)))];
problems.push(...checkRuntimeCoverage(root, paths.map(path => readFileSync(path, "utf8"))));
for (const path of paths) {
  const text = readFileSync(path, "utf8");
  const name = relative(root, path).replaceAll("\\", "/");
  const isAdapter = name === "docs/harness/claude-code.md" || /^skills\/poteto-mode\/references\/(?:runtime-terms|(?:codex|pi|t3)-runtime|model-config)\.md$/.test(name);
  if (name.endsWith("/runtime-terms.md")) continue;
  for (const [i, line] of text.split(/\r?\n/).entries()) {
    if (/pstack-models\.(?:mdc|md)|(?:claude-[a-z]+-\d|gpt-\d|gemini-\d|grok-\d)|falls back to sensible defaults|replaces the old defaults|Pick each subagent.s reasoning level/.test(line)) problems.push(`${name}:${i + 1}: obsolete runtime model contract`);
  }
  if (!isAdapter && /agent-transcripts|\.cursor\/projects|generalPurpose|github\.com\/cursor\/plugins/.test(text)) problems.push(`${name}: unadapted execution path or upstream source`);
  for (const section of text.split(/^## /m)) {
    if (/\.cursor\/skills/.test(section) && !section.includes("Upstream environment reference for this section:")) problems.push(`${name}: Cursor skills directory outside an explicitly conditional reference section`);
  }
}
for (const skill of readdirSync(join(root, "skills"))) {
  const text = readFileSync(join(root, "skills", skill, "SKILL.md"), "utf8");
  if (/^model:|^is_background:/m.test(text)) problems.push(`${skill}: hardcoded execution frontmatter`);
}
if (problems.length) { console.error(problems.join("\n")); process.exitCode = 1; }
else console.log(`Runtime scan passed across ${paths.length} Markdown files. This is static coverage, not an execution trial.`);
