import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const roles = new Map([
  ["feature, refactoring", false], ["bug-fix", false], ["perf-issue", false],
  ["hillclimb", false], ["judgment and prose", false], ["swarm workers", false],
  ["arena runners", true], ["arena cross-judge pool", true], ["interrogate reviewers", true],
]);
const fields = new Set(["agent", "model"]);
const flags = new Set(["--role", "--entry", "--agent", "--model", "--config", "--override-file"]);
function fail(code, message) { throw Object.assign(new Error(message), { code }); }
function object(value) { return value !== null && typeof value === "object" && !Array.isArray(value); }
function readConfig(path, optional = false) {
  let text;
  try { text = readFileSync(path, "utf8").replace(/^\uFEFF/, ""); }
  catch (error) {
    if (optional && error.code === "ENOENT") return {};
    fail("CONFIG_IO", "Cannot read the configuration file.");
  }
  let config;
  try { config = JSON.parse(text); } catch { fail("INVALID_CONFIG", "Configuration is not valid JSON."); }
  if (!object(config)) fail("INVALID_CONFIG", "Configuration must be an object of known role entries.");
  for (const [role, value] of Object.entries(config)) {
    if (!roles.has(role)) fail("INVALID_CONFIG", "Configuration contains an unknown role.");
    if (roles.get(role) ? !Array.isArray(value) || value.length === 0 : !object(value)) {
      fail("INVALID_CONFIG", "A role has the wrong object/list shape or an empty list.");
    }
    for (const entry of roles.get(role) ? value : [value]) {
      if (!object(entry) || Object.keys(entry).some(key => !fields.has(key))) {
        fail("INVALID_CONFIG", "Targets must contain only agent and model fields.");
      }
      for (const value of Object.values(entry)) {
        if (typeof value !== "string" || !value.trim()) fail("INVALID_CONFIG", "Target fields must be nonempty strings.");
      }
    }
  }
  return config;
}
function resolve() {
  const args = process.argv.slice(2);
  const options = {};
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i], value = args[i + 1];
    if (!flags.has(key) || Object.hasOwn(options, key) || !value || value.startsWith("--")) {
      fail("INVALID_ARGUMENT", "Use unique known options with a value for each option.");
    }
    options[key] = value;
  }
  const role = options["--role"];
  if (!roles.has(role)) fail("INVALID_ARGUMENT", "--role must name an existing pstack configuration entry.");
  const panel = roles.get(role);
  const hasFields = options["--agent"] !== undefined || options["--model"] !== undefined;
  if (options["--override-file"] && hasFields) fail("INVALID_ARGUMENT", "Use either an override file or target field overrides.");
  const hasIndex = options["--entry"] !== undefined;
  if (hasIndex && (!panel || !/^(0|[1-9]\d*)$/.test(options["--entry"]))) fail("INVALID_ARGUMENT", "--entry needs a nonnegative list index.");
  if (panel && hasFields && !hasIndex) fail("INVALID_ARGUMENT", "List field overrides require --entry.");
  const index = hasIndex ? Number(options["--entry"]) : undefined;
  if (hasIndex && !Number.isSafeInteger(index)) fail("INVALID_ARGUMENT", "List index is out of range.");
  const config = readConfig(options["--config"] ?? join(homedir(), ".config", "pstack", "roles.json"), true);
  const overrides = options["--override-file"] ? readConfig(options["--override-file"]) : {};
  const fromOverride = Object.hasOwn(overrides, role);
  const value = fromOverride
    ? panel ? overrides[role] : { ...config[role], ...overrides[role] }
    : config[role];
  if (value === undefined && (panel || !hasFields)) fail("MISSING_ROLE", "The selected role is not configured.");
  const entries = panel ? value : [value ?? {}];
  if (hasIndex && index >= entries.length) fail("INVALID_ARGUMENT", "List index is out of range.");
  return { ok: true, role, entries: entries.flatMap((entry, n) => {
    if (hasIndex && n !== index) return [];
    const target = {}, source = {};
    for (const key of fields) {
      const explicit = options[`--${key}`];
      target[key] = explicit ?? entry[key];
      source[key] = explicit !== undefined || (fromOverride && (panel || Object.hasOwn(overrides[role], key))) ? "override" : "global";
      if (typeof target[key] !== "string" || !target[key].trim()) fail("MISSING_FIELD", `The selected target needs ${key}.`);
    }
    return [{ index: n, ...target, source }];
  }) };
}
try { console.log(JSON.stringify(resolve())); }
catch (error) {
  console.log(JSON.stringify({ ok: false, error: { code: error.code ?? "CONFIG_IO", message: error.message } }));
  process.exitCode = 2;
}
