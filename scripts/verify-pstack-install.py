"""Install the generated portable group with Skills CLI into a disposable home."""
import argparse
import json
import os
import queue
import threading
from pathlib import Path
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "harness/pstack/portable/skills"

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pi-cli", help="Optional Pi CLI entry (.js or executable) for an offline loading check")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix="pstack-install-") as directory:
        home = Path(directory)
        env = dict(os.environ, HOME=str(home), USERPROFILE=str(home), CODEX_HOME=str(home / ".codex"),
                   CLAUDE_CONFIG_DIR=str(home / ".claude"), PI_CODING_AGENT_DIR=str(home / ".pi/agent"),
                   XDG_CONFIG_HOME=str(home / ".config"), DISABLE_TELEMETRY="1")
        command = [shutil.which("npx.cmd" if os.name == "nt" else "npx"), "--yes", "skills@latest", "add", str(SOURCE.parent),
                   "--skill", "*", "--global", "--agent", "codex", "pi", "--yes", "--json"]
        result = subprocess.run(command, cwd=home, env=env, capture_output=True, text=True, encoding="utf-8", errors="replace")
        if result.returncode:
            raise RuntimeError(result.stderr + result.stdout)
        count = 0
        for source in SOURCE.rglob("*"):
            if not source.is_file():
                continue
            rel = source.relative_to(SOURCE)
            installed = home / ".agents/skills" / rel
            if not installed.is_file() or source.read_bytes() != installed.read_bytes():
                raise RuntimeError(f"Missing or changed installed file: {rel}")
            count += 1
        receipts = json.loads(result.stdout)
        if len(receipts) != 59 or any(set(row["agents"]) != {"Codex", "Pi"} or row["status"] != "installed" for row in receipts):
            raise RuntimeError("Installer did not report both requested clients for every skill")
        claude = shutil.which("claude.cmd" if os.name == "nt" else "claude")
        claude_validated = None
        if claude:
            validation = subprocess.run([claude, "plugin", "validate", str(ROOT / "harness/pstack/claude-code")],
                                        cwd=home, env=env, capture_output=True, text=True, encoding="utf-8", timeout=30)
            if validation.returncode:
                raise RuntimeError(validation.stdout + validation.stderr)
            claude_validated = True
        codex = shutil.which("codex.cmd" if os.name == "nt" else "codex")
        codex_loaded = None
        if codex:
            (home / ".codex").mkdir(exist_ok=True)
            # Windows Known Folder discovery ignores a temporary USERPROFILE.
            # Use the supported CODEX_HOME skill directory for this isolated loader check.
            shutil.copytree(home / ".agents/skills", home / ".codex/skills")
            process = subprocess.Popen([codex, "app-server"], cwd=home, env=env, stdin=subprocess.PIPE,
                                       stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, encoding="utf-8")
            responses = queue.Queue()
            def receive():
                for line in process.stdout:
                    responses.put(json.loads(line))
            reader = threading.Thread(target=receive, daemon=True)
            reader.start()
            def request(identifier, method, params):
                process.stdin.write(json.dumps({"id": identifier, "method": method, "params": params}) + "\n")
                process.stdin.flush()
                while True:
                    reply = responses.get(timeout=30)
                    if reply.get("id") == identifier:
                        if "error" in reply:
                            raise RuntimeError(reply["error"])
                        return reply["result"]
            try:
                request(1, "initialize", {"clientInfo": {"name": "pstack-install-check", "version": "1.0"}})
                process.stdin.write('{"method":"initialized"}\n'); process.stdin.flush()
                skills = request(2, "skills/list", {"cwds": [str(home)], "forceReload": True})
                names = {skill["name"] for group in skills["data"] for skill in group["skills"]}
                expected = {p.parent.name for p in SOURCE.glob("*/SKILL.md")}
                if not expected.issubset(names):
                    raise RuntimeError("Codex loader missing skills: " + str(expected - names))
                loaded = {skill["name"]: Path(skill["path"]).resolve() for group in skills["data"] for skill in group["skills"]}
                for name in expected:
                    if not loaded[name].samefile(home / ".codex/skills" / name / "SKILL.md"):
                        raise RuntimeError("Codex loaded another installation: " + str(loaded[name]) + " expected " + str(home / ".codex/skills" / name / "SKILL.md"))
                codex_loaded = len(expected)
            finally:
                process.stdin.close()
                try:
                    process.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    process.kill(); process.wait()
                process.stdout.close()
        pi_loaded = None
        if args.pi_cli:
            command = ([shutil.which("node"), args.pi_cli] if args.pi_cli.endswith(".js") else [args.pi_cli])
            process = subprocess.Popen([*command, "--mode", "rpc", "--offline", "--no-session", "--no-extensions"],
                                       cwd=home, env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                       stderr=subprocess.DEVNULL, text=True, encoding="utf-8")
            responses = queue.Queue()
            def receive_pi():
                for line in process.stdout:
                    responses.put(json.loads(line))
            reader = threading.Thread(target=receive_pi, daemon=True); reader.start()
            try:
                process.stdin.write('{"id":"commands","type":"get_commands"}\n'); process.stdin.flush()
                while True:
                    response = responses.get(timeout=30)
                    if response.get("id") == "commands":
                        break
                commands = response.get("data", {}).get("commands", [])
                names = {row["name"] for row in commands}
                expected = {"skill:" + p.parent.name for p in SOURCE.glob("*/SKILL.md")}
                if not expected.issubset(names):
                    raise RuntimeError("Pi loader missing explicit skill commands: " + str(expected - names))
                for row in commands:
                    if row["name"] in expected and not Path(row.get("path") or row.get("sourceInfo", {}).get("path", "")).samefile(home / ".agents/skills" / row["name"].removeprefix("skill:") / "SKILL.md"):
                        raise RuntimeError("Pi loaded another installation: " + row["name"])
                pi_loaded = len(expected)
            finally:
                process.stdin.close()
                try:
                    process.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    process.kill(); process.wait()
                process.stdout.close()
        print(json.dumps({"portable_files_verified": count, "skills": len(list(SOURCE.glob("*/SKILL.md"))),
                          "installer": "Skills CLI", "codex_store": ".agents/skills", "pi_store": ".agents/skills",
                          "claude_manifest_validated": claude_validated, "codex_loader_path": ".codex/skills (isolated copy)", "codex_loader_count": codex_loaded, "pi_explicit_commands": pi_loaded}))

if __name__ == "__main__":
    main()
