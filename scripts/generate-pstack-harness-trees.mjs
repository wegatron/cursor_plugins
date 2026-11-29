#!/usr/bin/env node
import { chmodSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, isAbsolute, join, posix, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

import { checkRuntimeCoverage } from "./pstack-runtime-coverage.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = join(ROOT, "pstack");
const OUT = join(ROOT, "harness", "pstack");
const GITHUB = "https://github.com/wegatron/cursor_plugins";
const LINK = /\]\(<?([^\s)>]+)>?(?:\s+"[^"]*")?\)/g;
const TEXT = new Set([".md", ".json", ".mjs", ".js", ".ts", ".tsx", ".sh", ".yml", ".yaml", ".txt", ".tsv", ".html", ".css", ".svg"]);
const posixPath = path => path.split("\\").join("/");
const normalize = text => text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
const problems = [];
const modes = new Map(execFileSync("git", ["ls-files", "--stage", "-z"], { cwd: ROOT, encoding: "utf8" })
  .split("\0").filter(Boolean).map(line => { const tab = line.indexOf("\t"); return [line.slice(tab + 1), line.slice(0, 6)]; }));
function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).sort().flatMap(name => {
    if (["node_modules", ".DS_Store", "__pycache__"].includes(name)) return [];
    const path = join(dir, name);
    if (lstatSync(path).isSymbolicLink()) throw new Error(`Symlink is not a package input: ${path}`);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}
function read(path, source = false) {
  let bytes = readFileSync(path);
  const text = basename(path) === "LICENSE" || TEXT.has(extname(path)) || bytes.subarray(0, 2).toString() === "#!";
  if (text) bytes = Buffer.from(normalize(bytes.toString("utf8")));
  const key = posixPath(relative(ROOT, path));
  if (source && !modes.has(key)) throw new Error(`Stage source before generating: ${key}`);
  return { bytes, executable: modes.get(key) === "100755", text };
}
function input(path) { return read(join(SOURCE, path), true); }
function fileText(text) { return { bytes: Buffer.from(text), executable: false, text: true }; }
const external = href => /^[a-z][a-z\d+.-]*:/i.test(href) || href.startsWith("//");
function target(from, href) {
  if (external(href) || href.startsWith("#")) return null;
  return posix.normalize(posix.join(posix.dirname(from), decodeURIComponent(href.split(/[?#]/)[0])));
}
function contained(path) { return path !== ".." && !path.startsWith("../") && !posix.isAbsolute(path); }
function has(files, path) { return files.has(path) || [...files.keys()].some(key => key.startsWith(path.replace(/\/$/, "") + "/")); }
const skills = readdirSync(join(SOURCE, "skills")).filter(name => existsSync(join(SOURCE, "skills", name, "SKILL.md"))).sort();
for (const skill of skills) {
  const text = input(`skills/${skill}/SKILL.md`).bytes.toString();
  const name = text.match(/^---\n[\s\S]*?^name:\s*["']?([^\n"']+)/m)?.[1].trim();
  if (name !== skill || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skill) || skill.length > 64) problems.push(`Invalid skill name: ${skill}`);
}
problems.push(...checkRuntimeCoverage(SOURCE, walk(join(SOURCE, "skills")).filter(path => path.endsWith(".md")).map(path => readFileSync(path, "utf8"))));
const agentTargets = new Map([
  ["agents/poteto-agent.md", "skills/poteto-mode/references/poteto-agent.md"],
  ["agents/comment-sicko.md", "skills/no-comments/references/comment-sicko.md"],
]);
function render(kind) {
  const files = new Map();
  const origins = new Map();
  const sourceFiles = [...walk(join(SOURCE, "skills"))];
  if (kind === "claude-code") sourceFiles.push(...walk(join(SOURCE, "agents")), ...walk(join(SOURCE, "docs", "guide")), ...walk(join(SOURCE, "docs", "harness")), join(SOURCE, "README.md"));
  for (const path of sourceFiles) {
    const key = posixPath(relative(SOURCE, path));
    files.set(key, read(path, true)); origins.set(key, key);
  }
  if (kind === "portable") {
    for (const [from, to] of agentTargets) { files.set(to, input(from)); origins.set(to, from); }
    files.set("README.md", fileText("# Portable pstack skills\n\nInstall the complete skills group for Codex or Pi. Runtime support depends on available tools; see poteto-mode.\n"));
    files.set("skills/poteto-mode/references/pstack-license.txt", input("LICENSE"));
  }
  files.set("LICENSE", input("LICENSE"));
  if (kind === "claude-code") for (const path of ["plugin.json", ".claude-plugin/plugin.json"]) files.set(path, input("plugin.json"));
  for (const [path, entry] of files) {
    if (!path.endsWith(".md")) continue;
    const from = origins.get(path) ?? path;
    let text = entry.bytes.toString();
    text = text.replace(LINK, (whole, href) => {
      const dest = target(from, href);
      if (dest === null) return whole;
      if (!contained(dest) || !existsSync(join(SOURCE, dest))) { problems.push(`${kind}/${path}: missing or escaping source link ${href}`); return whole; }
      const mapped = kind === "portable" ? agentTargets.get(dest) ?? dest : dest;
      const suffix = href.slice(href.search(/[?#]|$/));
      if (has(files, mapped) && (kind !== "portable" || mapped.startsWith("skills/"))) return whole.replace(href, (posix.relative(posix.dirname(path), mapped) || posix.basename(mapped)) + suffix);
      const linkKind = statSync(join(SOURCE, dest)).isDirectory() ? "tree" : "blob";
      return whole.replace(href, `${GITHUB}/${linkKind}/main/pstack/${dest}${suffix}`);
    });
    if (/^skills\/[^/]+\/SKILL\.md$/.test(path)) {
      const local = dest => posix.relative(posix.dirname(path), dest);
      const intro = kind === "claude-code"
        ? `In Claude Code, read [the client adapter](${local("docs/harness/claude-code.md")}) before executing this skill.\n`
        : `In Codex, read [the Codex runtime](${local("skills/poteto-mode/references/codex-runtime.md")}); in Pi, read [the Pi runtime](${local("skills/poteto-mode/references/pi-runtime.md")}) before executing this skill. Read only the matching client instructions.\n`;
      if (/^# /m.test(text)) text = text.replace(/^(# [^\n]+)\n*/m, `$1\n\n${intro}\n`);
      else text = text.replace(/^(---\n[\s\S]*?\n---\n)/, `$1\n${intro}\n`);
    }
    entry.bytes = Buffer.from(text);
  }
  const installFiles = kind === "portable" ? new Map([...files].filter(([p]) => p.startsWith("skills/"))) : files;
  for (const [path, entry] of installFiles) {
    if (!path.endsWith(".md")) continue;
    for (const [, href] of entry.bytes.toString().matchAll(LINK)) {
      const dest = target(path, href);
      if (dest !== null && (!contained(dest) || !has(installFiles, dest))) problems.push(`${kind}/${path}: unavailable installed link ${href}`);
    }
  }
  return files;
}
try {
  const rendered = new Map([["README.md", fileText("# Generated pstack packages\n\nEdit pstack sources, stage new files, then run `node scripts/generate-pstack-harness-trees.mjs`. Claude Code uses claude-code; Codex and Pi use portable. Do not edit these outputs.\n")]]);
  for (const kind of ["claude-code", "portable"]) for (const [path, entry] of render(kind)) rendered.set(`${kind}/${path}`, entry);
  if (problems.length) throw new Error(problems.join("\n"));
  if (process.argv.includes("--check")) {
    const onDisk = new Map(walk(OUT).map(path => [posixPath(relative(OUT, path)), read(path)]));
    const drift = [];
    for (const path of new Set([...rendered.keys(), ...onDisk.keys()])) {
      const want = rendered.get(path), have = onDisk.get(path);
      if (!want || !have || !want.bytes.equals(have.bytes)) { drift.push(path); continue; }
      const key = `harness/pstack/${path}`;
      const modeWrong = process.platform === "win32"
        ? want.executable ? modes.get(key) !== "100755" : modes.get(key) === "100755"
        : Boolean(statSync(join(OUT, path)).mode & 0o111) !== want.executable;
      if (modeWrong) drift.push(`${path}: git add this file and git update-index --chmod=${want.executable ? "+x" : "-x"} ${key}`);
    }
    if (drift.length) throw new Error(`Generated packages differ:\n${drift.slice(0, 30).join("\n")}\nGenerate, stage outputs, set executable modes, then --check.`);
    console.log("Both pstack packages are up to date.");
  } else {
    const rel = relative(ROOT, OUT);
    if (isAbsolute(rel) || rel.startsWith("..") || [join(ROOT, "harness"), OUT].some(path => existsSync(path) && lstatSync(path).isSymbolicLink())) throw new Error("Unsafe generated output directory.");
    rmSync(OUT, { recursive: true, force: true });
    for (const [path, entry] of rendered) {
      const dest = join(OUT, path); mkdirSync(dirname(dest), { recursive: true }); writeFileSync(dest, entry.bytes);
      if (process.platform !== "win32") chmodSync(dest, entry.executable ? 0o755 : 0o644);
    }
    console.log(`Generated ${skills.length} skills for Claude Code and Codex/Pi.`);
    if (process.platform === "win32") for (const [path, entry] of rendered) if (entry.executable) console.log(`git update-index --chmod=+x harness/pstack/${path}`);
  }
} catch (error) { console.error(error.message); process.exitCode = 1; }
