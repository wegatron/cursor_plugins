import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import test from "node:test";

const generator = fileURLToPath(new URL("../generate-pstack-harness-trees.mjs", import.meta.url));
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "pstack-harness-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  function put(path, text) { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); }
  put("scripts/generate-pstack-harness-trees.mjs", readFileSync(generator));
  put("scripts/pstack-runtime-coverage.mjs", readFileSync(new URL("../pstack-runtime-coverage.mjs", import.meta.url)));
  put("scripts/check-pstack-runtime.mjs", readFileSync(new URL("../check-pstack-runtime.mjs", import.meta.url)));
  put("pstack/skills/poteto-mode/references/runtime-terms.md", readFileSync(new URL("../../pstack/skills/poteto-mode/references/runtime-terms.md", import.meta.url)));
  put("pstack/README.md", "# Pstack\n"); put("pstack/LICENSE", "MIT\r\n");
  put("pstack/plugin.json", '{"name":"pstack","version":"1.0.0"}');
  put("pstack/docs/guide/01-setup.md", "# Setup\n");
  put("pstack/docs/harness/claude-code.md", "# Adapter\n[Terms](../../skills/poteto-mode/references/runtime-terms.md)\n`Task` poteto-agent comment-sicko Run another pstack skill\n");
  put("pstack/agents/poteto-agent.md", "# Agent\n"); put("pstack/agents/comment-sicko.md", "# Comments\n");
  put("pstack/skills/poteto-mode/SKILL.md", "---\r\nname: poteto-mode\r\ndescription: test\r\n---\r\n# Mode\r\nUse `Task`. [Agent](../../agents/poteto-agent.md)\r\n");
  put("pstack/skills/no-comments/SKILL.md", "---\nname: no-comments\ndescription: test\n---\n# Comments\nUse `Task`. [Agent](../../agents/comment-sicko.md)\n");
  for (const runtime of ["codex-runtime", "pi-runtime", "t3-runtime"]) put(`pstack/skills/poteto-mode/references/${runtime}.md`, "# Runtime\n[Terms](runtime-terms.md)\n");
  put("pstack/skills/poteto-mode/scripts/run", "#!/bin/sh\necho ok\n");
  const git = (...args) => spawnSync("git", args, { cwd: root, encoding: "utf8" });
  assert.equal(git("init", "-q").status, 0); git("config", "core.autocrlf", "false");
  assert.equal(git("add", "pstack").status, 0);
  assert.equal(git("update-index", "--chmod=+x", "pstack/skills/poteto-mode/scripts/run").status, 0);
  const run = (...args) => spawnSync(process.execPath, ["scripts/generate-pstack-harness-trees.mjs", ...args], { cwd: root, encoding: "utf8" });
  return { root, put, git, run };
}

test("generates both usable installation layouts from CRLF source", t => {
  const f = fixture(t);
  const result = f.run();
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const portable = readFileSync(join(f.root, "harness/pstack/portable/skills/no-comments/SKILL.md"), "utf8");
  assert.match(portable, /references\/comment-sicko\.md/);
  assert.match(portable, /\.\.\/poteto-mode\/references\/pi-runtime\.md/);
  assert.equal(portable.includes("\r\n"), false);
  assert.equal(existsSync(join(f.root, "harness/pstack/claude-code/agents/comment-sicko.md")), true);
  assert.equal(existsSync(join(f.root, "harness/pstack/portable/skills/no-comments/references/comment-sicko.md")), true);
});


test("check detects byte drift, preserves binary, and rejects missing links", t => {
  const f = fixture(t);
  const binary = Buffer.from([0, 255, 13, 10, 128]);
  f.put("pstack/skills/no-comments/asset.bin", binary);
  f.git("add", "pstack");
  assert.equal(f.run().status, 0);
  assert.deepEqual(readFileSync(join(f.root, "harness/pstack/portable/skills/no-comments/asset.bin")), binary);
  f.git("add", "harness");
  for (const kind of ["claude-code", "portable"]) f.git("update-index", "--chmod=+x", `harness/pstack/${kind}/skills/poteto-mode/scripts/run`);
  assert.equal(f.run("--check").status, 0);
  f.put("harness/pstack/portable/skills/no-comments/asset.bin", Buffer.from([0]));
  assert.notEqual(f.run("--check").status, 0);
  f.put("pstack/skills/no-comments/SKILL.md", "---\nname: no-comments\n---\n# Test\n[Missing](missing.md)\n");
  assert.match(f.run().stderr, /missing or escaping source link/);
});

test("Windows executable outputs require a tracked executable index entry", { skip: process.platform !== "win32" }, t => {
  const f = fixture(t);
  assert.equal(f.run().status, 0);
  assert.notEqual(f.run("--check").status, 0, "untracked executable must fail");
  f.git("add", "harness");
  assert.notEqual(f.run("--check").status, 0, "100644 executable must fail");
  for (const kind of ["claude-code", "portable"]) f.git("update-index", "--chmod=+x", `harness/pstack/${kind}/skills/poteto-mode/scripts/run`);
  const before = f.git("ls-files", "--stage").stdout;
  assert.equal(f.run("--check").status, 0);
  assert.equal(f.git("ls-files", "--stage").stdout, before, "check must not modify the index");
});


test("generation refuses a redirected output ancestor", t => {
  const f = fixture(t);
  f.put("outside/pstack/keep.txt", "keep");
  symlinkSync(join(f.root, "outside"), join(f.root, "harness"), "junction");
  const result = f.run();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unsafe generated output/);
  assert.equal(readFileSync(join(f.root, "outside/pstack/keep.txt"), "utf8"), "keep");
});


test("portable help preserves the Claude adapter link meaning", t => {
  const f = fixture(t);
  f.put("pstack/skills/no-comments/SKILL.md", "---\nname: no-comments\n---\n# Help\n[Claude adapter](../../docs/harness/claude-code.md)\n");
  assert.equal(f.run().status, 0);
  const text = readFileSync(join(f.root, "harness/pstack/portable/skills/no-comments/SKILL.md"), "utf8");
  assert.match(text, /\[Claude adapter\]\(https:\/\/github.com\/wegatron\/cursor_plugins\/blob\/main\/pstack\/docs\/harness\/claude-code.md\)/);
});

test("missing runtime term mapping fails generation, not just documentation checks", t => {
  const f = fixture(t);
  const path = "pstack/skills/poteto-mode/references/runtime-terms.md";
  const matrix = readFileSync(join(f.root, path), "utf8");
  f.put(path, matrix.split("\n").filter(line => !line.startsWith("| `Task` |")).join("\n"));
  assert.match(f.run().stderr, /No complete Claude\/Codex\/Pi\/T3 runtime mapping for `Task`/);
});

test("runtime scan rejects operational Cursor paths and new hardcoded model families", t => {
  const f = fixture(t);
  for (const bad of ["Read agent-transcripts/", "Spawn generalPurpose", "Use gemini-4-neon", "Use claude-fable-5", "https://github.com/cursor/plugins"] ) {
    f.put("pstack/skills/no-comments/SKILL.md", "---\nname: no-comments\n---\n# Help\n" + bad);
    const result = spawnSync(process.execPath, ["scripts/check-pstack-runtime.mjs"], { cwd: f.root, encoding: "utf8" });
    assert.notEqual(result.status, 0, bad);
    assert.match(result.stderr, /obsolete runtime model contract|unadapted execution/);
  }
});
