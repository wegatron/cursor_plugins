import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import test from "node:test";

const cli = fileURLToPath(new URL("../resolve-role.mjs", import.meta.url));
function fixture(t, config) {
  const dir = mkdtempSync(join(tmpdir(), "pstack-role-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, "roles.json");
  if (config !== undefined) writeFileSync(path, JSON.stringify(config));
  return { dir, path, run: (...args) => {
    const result = spawnSync(process.execPath, [cli, "--config", path, ...args], { encoding: "utf8" });
    return { status: result.status, body: JSON.parse(result.stdout), stderr: result.stderr };
  } };
}

test("resolves the selected global target without changing the file", t => {
  const f = fixture(t, { "bug-fix": { agent: "codex", model: "test-model" } });
  const before = readFileSync(f.path, "utf8");
  assert.deepEqual(f.run("--role", "bug-fix"), { status: 0, stderr: "", body: {
    ok: true, role: "bug-fix", entries: [{ index: 0, agent: "codex", model: "test-model", source: { agent: "global", model: "global" } }],
  } });
  assert.equal(readFileSync(f.path, "utf8"), before);
});

test("overrides only the specified field of one list seat", t => {
  const f = fixture(t, { "interrogate reviewers": [{ agent: "codex", model: "a" }, { agent: "claudeAgent", model: "b" }] });
  assert.deepEqual(f.run("--role", "interrogate reviewers", "--entry", "1", "--model", "c").body.entries,
    [{ index: 1, agent: "claudeAgent", model: "c", source: { agent: "global", model: "override" } }]);
});

test("a complete invocation target works without a global file", t => {
  const f = fixture(t);
  assert.equal(f.run("--role", "bug-fix", "--agent", "codex", "--model", "a").status, 0);
});

test("a whole panel override replaces the global list", t => {
  const f = fixture(t, { "arena runners": [{ agent: "codex", model: "a" }, { agent: "codex", model: "b" }] });
  const override = join(f.dir, "override.json");
  writeFileSync(override, JSON.stringify({ "arena runners": [{ agent: "pi", model: "c" }, { agent: "claudeAgent", model: "d" }] }));
  assert.deepEqual(f.run("--role", "arena runners", "--override-file", override).body.entries.map(x => [x.agent, x.model]),
    [["pi", "c"], ["claudeAgent", "d"]]);
});

test("configuration and invocation errors are JSON failures, never model fallbacks", t => {
  for (const [config, args, code] of [
    [{}, ["--role", "bug-fix"], "MISSING_ROLE"],
    [{ "bug-fix": { agent: "codex" } }, ["--role", "bug-fix"], "MISSING_FIELD"],
    [{ unknown: { agent: "codex", model: "a" } }, ["--role", "bug-fix"], "INVALID_CONFIG"],
    [{ "bug-fix": { agent: "codex", model: "a", secret: "not-output" } }, ["--role", "bug-fix"], "INVALID_CONFIG"],
    [{ "interrogate reviewers": [] }, ["--role", "interrogate reviewers"], "INVALID_CONFIG"],
    [{ "interrogate reviewers": [{ agent: "pi", model: "a" }] }, ["--role", "interrogate reviewers", "--model", "b"], "INVALID_ARGUMENT"],
    [{ "interrogate reviewers": [{ agent: "pi", model: "a" }] }, ["--role", "interrogate reviewers", "--entry", "2"], "INVALID_ARGUMENT"],
    [{ "bug-fix": { agent: "codex", model: "a" } }, ["--role", "bug-fix", "--entry", "0"], "INVALID_ARGUMENT"],
    [{}, ["--role", "unknown"], "INVALID_ARGUMENT"],
    [{}, ["--role", "bug-fix", "--role", "hillclimb"], "INVALID_ARGUMENT"],
  ]) {
    const f = fixture(t, config);
    const result = f.run(...args);
    assert.equal(result.status, 2);
    assert.equal(result.body.error.code, code);
    assert.equal(JSON.stringify(result.body).includes("not-output"), false);
  }
});

test("corrupt configuration cannot be hidden by an invocation override", t => {
  const f = fixture(t);
  writeFileSync(f.path, "{invalid");
  const result = f.run("--role", "bug-fix", "--agent", "codex", "--model", "a");
  assert.equal(result.status, 2);
  assert.equal(result.body.error.code, "INVALID_CONFIG");
});


test("a scalar override file merges fields and reports their sources", t => {
  const f = fixture(t, { "bug-fix": { agent: "codex", model: "a" } });
  const override = join(f.dir, "override.json");
  writeFileSync(override, JSON.stringify({ "bug-fix": { model: "b" } }));
  assert.deepEqual(f.run("--role", "bug-fix", "--override-file", override).body.entries,
    [{ index: 0, agent: "codex", model: "b", source: { agent: "global", model: "override" } }]);
});
